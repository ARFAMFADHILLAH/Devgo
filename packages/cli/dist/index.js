import os from "os";
import fs from "fs";
import path from "path";
import http from "http";
import { Command } from "commander";
import chalk from "chalk";
import qrcode from "qrcode-terminal";
import { loadConfig } from "@devgo/config";
import { generateToken, generateSessionId } from "@devgo/protocol";
import { getTunnelProvider, checkTunnelProviders } from "./tunnel.js";
const program = new Command();
program
    .name("devgo")
    .description("Code locally. Preview anywhere.")
    .version("0.1.0");
function getAllLocalIps() {
    const ips = [];
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        const nets = interfaces[name];
        if (!nets)
            continue;
        for (const net of nets) {
            if (net.family === "IPv4" && !net.internal) {
                ips.push(net.address);
            }
        }
    }
    return ips.length > 0 ? ips : ["127.0.0.1"];
}
function getBestLocalIp() {
    const ips = getAllLocalIps();
    for (const ip of ips) {
        if (ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.")) {
            return ip;
        }
    }
    return ips[0];
}
function detectFramework(cwd) {
    const config = loadConfig(cwd);
    if (config.framework && config.server) {
        return {
            framework: config.framework,
            command: config.server.command,
            args: config.server.args || [],
            port: config.server.port || 3000,
            configFile: "devgo.config.json"
        };
    }
    // Laravel check
    if (fs.existsSync(path.join(cwd, "artisan"))) {
        return {
            framework: "laravel",
            command: "php",
            args: ["artisan", "serve", "--host=0.0.0.0", "--port=8000"],
            port: 8000
        };
    }
    // Package.json check
    const pkgPath = path.join(cwd, "package.json");
    if (fs.existsSync(pkgPath)) {
        try {
            const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
            const deps = { ...pkg.dependencies, ...pkg.devDependencies };
            const scripts = pkg.scripts || {};
            if (deps["next"]) {
                return { framework: "next", command: "npm", args: ["run", "dev", "--", "-H", "0.0.0.0", "-p", "3000"], port: 3000 };
            }
            if (deps["nuxt"]) {
                return { framework: "nuxt", command: "npm", args: ["run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"], port: 3000 };
            }
            if (deps["vite"]) {
                return { framework: "vite", command: "npm", args: ["run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"], port: 5173 };
            }
            if (deps["astro"]) {
                return { framework: "astro", command: "npm", args: ["run", "dev", "--", "--host", "0.0.0.0", "--port", "4321"], port: 4321 };
            }
            if (deps["@remix-run/dev"] || deps["remix"]) {
                return { framework: "remix", command: "npm", args: ["run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"], port: 3000 };
            }
            if (deps["sveltekit"] || deps["@sveltejs/kit"]) {
                return { framework: "sveltekit", command: "npm", args: ["run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"], port: 5173 };
            }
            if (scripts.start || scripts.dev) {
                const script = scripts.dev || scripts.start;
                return {
                    framework: "node",
                    command: "npm",
                    args: ["run", script.split(" ")[0], "--", ...script.split(" ").slice(1)],
                    port: 3000
                };
            }
        }
        catch { }
    }
    // PHP Native check
    if (fs.existsSync(path.join(cwd, "index.php"))) {
        return {
            framework: "php-native",
            command: "php",
            args: ["-S", "0.0.0.0:8080"],
            port: 8080
        };
    }
    // Go check
    if (fs.existsSync(path.join(cwd, "go.mod"))) {
        return {
            framework: "go",
            command: "go",
            args: ["run", "."],
            port: 8080
        };
    }
    // Python check
    if (fs.existsSync(path.join(cwd, "requirements.txt")) ||
        fs.existsSync(path.join(cwd, "pyproject.toml")) ||
        fs.existsSync(path.join(cwd, "manage.py"))) {
        return {
            framework: "python",
            command: "python",
            args: ["-m", "http.server", "8000"],
            port: 8000
        };
    }
    return {
        framework: "unknown",
        port: 3000
    };
}
async function checkHealth(url, timeoutMs = 5000) {
    const start = Date.now();
    let lastError = "";
    while (Date.now() - start < timeoutMs) {
        try {
            await new Promise((resolve, reject) => {
                const req = http.get(url, (res) => {
                    if (res.statusCode && res.statusCode < 500) {
                        resolve();
                    }
                    else {
                        reject(new Error(`Status ${res.statusCode}`));
                    }
                });
                req.on("error", reject);
                req.setTimeout(1000, () => {
                    req.destroy();
                    reject(new Error("Timeout"));
                });
            });
            return { ready: true };
        }
        catch (err) {
            lastError = err instanceof Error ? err.message : String(err);
            await new Promise((r) => setTimeout(r, 500));
        }
    }
    return { ready: false, error: lastError };
}
program
    .command("start")
    .description("Start preview server and generate QR code")
    .option("-p, --port <number>", "Port to use")
    .option("-h, --host <string>", "Host to bind")
    .option("-a, --attach <url>", "Attach to existing running server")
    .option("-t, --tunnel [provider]", "Enable remote preview tunnel (ngrok, localtunnel)")
    .option("--no-diagnostics", "Skip diagnostic output")
    .action(async (options) => {
    console.log(chalk.blue("🔍 Detecting project framework..."));
    const cwd = process.cwd();
    const config = loadConfig(cwd);
    const detected = detectFramework(cwd);
    const port = options.port ? parseInt(options.port, 10) : detected.port;
    const ip = getBestLocalIp();
    let previewUrl = options.attach;
    let tunnelProcess = null;
    if (!previewUrl) {
        console.log(chalk.yellow(`📦 Framework detected: ${detected.framework}${detected.configFile ? ` (via ${detected.configFile})` : ""}`));
        if (!detected.command) {
            console.error(chalk.red("❌ Could not determine start command."));
            process.exit(1);
        }
        console.log(chalk.green(`🚀 Starting server: ${detected.command} ${detected.args?.join(" ")}`));
        const { spawn } = await import("child_process");
        const child = spawn(detected.command, detected.args || [], {
            stdio: "inherit",
            shell: true
        });
        child.on("error", (err) => {
            console.error(chalk.red(`❌ Failed to start server process: ${err.message}`));
            process.exit(1);
        });
        previewUrl = `http://${ip}:${port}`;
        console.log(chalk.blue(`⏳ Waiting for server at ${previewUrl}...`));
        const { ready, error } = await checkHealth(previewUrl, 15000);
        if (!ready) {
            console.warn(chalk.yellow(`\n⚠️ Server did not respond to health check in time, showing QR anyway...\n`));
        }
        else {
            console.log(chalk.green("✅ Server is ready!"));
        }
        // Handle tunnel if requested via CLI option or config
        const useTunnel = options.tunnel || config.connection?.mode === "tunnel";
        if (useTunnel) {
            const providerName = typeof options.tunnel === "string" ? options.tunnel : (config.connection?.tunnel?.provider || "ngrok");
            console.log(chalk.blue(`🌐 Starting secure tunnel (${providerName})...`));
            try {
                const provider = getTunnelProvider(providerName);
                const isInstalled = await provider.isInstalled();
                if (!isInstalled) {
                    console.error(chalk.red(`❌ Tunnel provider '${providerName}' is not installed.`));
                    console.log(chalk.yellow(`💡 Install command: ${provider.installCommand()}`));
                    child.kill();
                    process.exit(1);
                }
                const tunnelConfig = config.connection?.tunnel || {};
                const tunnelResult = await provider.start(port, {
                    provider: providerName,
                    authToken: tunnelConfig.authToken,
                    subdomain: tunnelConfig.subdomain,
                    customUrl: tunnelConfig.customUrl,
                });
                previewUrl = tunnelResult.publicUrl;
                tunnelProcess = tunnelResult.process;
                console.log(chalk.green(`✅ Secure tunnel active: ${previewUrl}`));
            }
            catch (err) {
                console.error(chalk.red(`❌ Failed to start tunnel: ${err instanceof Error ? err.message : String(err)}`));
                child.kill();
                process.exit(1);
            }
        }
        process.on("SIGINT", () => {
            console.log(chalk.gray("\n🛑 Shutting down server and tunnel..."));
            child.kill();
            if (tunnelProcess)
                tunnelProcess.kill();
            process.exit(0);
        });
    }
    const sessionId = generateSessionId();
    const token = generateToken();
    const payload = JSON.stringify({
        version: 1,
        type: "devgo-connection",
        sessionId,
        url: previewUrl,
        token,
        expiresAt: new Date(Date.now() + 3600000).toISOString()
    });
    console.log(chalk.cyan("\n📱 Scan this QR code with DevGo Mobile:\n"));
    qrcode.generate(payload, { small: true }, (qrcodeStr) => {
        console.log(qrcodeStr);
    });
    console.log(chalk.gray(`\nURL: ${previewUrl}`));
    console.log(chalk.gray(`Session ID: ${sessionId}`));
    console.log(chalk.gray(`Token: ${token}\n`));
});
program
    .command("status")
    .description("Show network and tunnel diagnostics")
    .action(async () => {
    const ips = getAllLocalIps();
    console.log(chalk.blue("🌐 Network Interfaces:"));
    for (const ip of ips) {
        console.log(chalk.gray(`   - ${ip}`));
    }
    console.log(chalk.blue("\n🚇 Tunnel Providers Status:"));
    const providers = await checkTunnelProviders();
    for (const p of providers) {
        const status = p.installed ? chalk.green("Installed") : chalk.red("Not Installed");
        console.log(chalk.gray(`   - ${p.name}: ${status}`));
        if (!p.installed) {
            console.log(chalk.gray(`     Install: ${p.installCmd}`));
        }
    }
});
program
    .command("config")
    .description("Generate devgo.config.json template")
    .action(() => {
    const template = {
        name: "My Project",
        framework: "laravel",
        server: {
            command: "php",
            args: ["artisan", "serve", "--host=0.0.0.0", "--port=8000"],
            port: 8000
        },
        connection: {
            mode: "lan",
            tunnel: {
                provider: "ngrok",
                authToken: "",
                subdomain: ""
            }
        }
    };
    const output = JSON.stringify(template, null, 2);
    console.log(chalk.cyan("📝 devgo.config.json template:\n"));
    console.log(output);
    console.log(chalk.gray("\nSave this file to your project root to customize DevGo behavior."));
});
program.parse();
