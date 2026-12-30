import { spawn } from "child_process";
import chalk from "chalk";
export class BaseTunnelProvider {
    async stop(process) {
        return new Promise((resolve) => {
            process.on("exit", () => resolve());
            process.kill("SIGTERM");
            setTimeout(() => {
                if (!process.killed)
                    process.kill("SIGKILL");
                resolve();
            }, 2000);
        });
    }
    async isInstalled() {
        return false;
    }
}
export class NgrokTunnelProvider extends BaseTunnelProvider {
    name = "ngrok";
    async isInstalled() {
        return new Promise((resolve) => {
            const check = spawn("ngrok", ["version"], { stdio: "ignore" });
            check.on("error", () => resolve(false));
            check.on("exit", (code) => resolve(code === 0));
        });
    }
    installCommand() {
        return "npm install -g ngrok";
    }
    async start(localPort, config) {
        const args = ["http", String(localPort), "--log=stdout"];
        if (config.authToken) {
            args.unshift("authtoken", config.authToken);
            await this.runCommand("ngrok", ["authtoken", config.authToken]);
            args.shift();
            args.shift();
        }
        if (config.subdomain) {
            args.push("--domain", `${config.subdomain}.ngrok.io`);
        }
        return new Promise((resolve, reject) => {
            const process = spawn("ngrok", args, { stdio: ["ignore", "pipe", "pipe"] });
            let publicUrl = "";
            let resolved = false;
            const timeout = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    reject(new Error("Ngrok startup timeout"));
                }
            }, 30000);
            process.stdout?.on("data", (data) => {
                const output = data.toString();
                const urlMatch = output.match(/https?:\/\/[a-zA-Z0-9.-]+\.ngrok[-\w]*\.(io|app|dev)/);
                if (urlMatch && !publicUrl) {
                    publicUrl = urlMatch[0];
                    if (!resolved) {
                        resolved = true;
                        clearTimeout(timeout);
                        resolve({ publicUrl, process });
                    }
                }
            });
            process.stderr?.on("data", (data) => {
                console.error(chalk.gray(`[ngrok] ${data.toString().trim()}`));
            });
            process.on("error", (err) => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(err);
                }
            });
            process.on("exit", (code) => {
                if (!resolved && code !== 0) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(new Error(`Ngrok exited with code ${code}`));
                }
            });
        });
    }
    runCommand(cmd, args) {
        return new Promise((resolve, reject) => {
            const p = spawn(cmd, args, { stdio: "inherit", shell: true });
            p.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`Exit code ${code}`)));
            p.on("error", reject);
        });
    }
}
export class LocaltunnelTunnelProvider extends BaseTunnelProvider {
    name = "localtunnel";
    async isInstalled() {
        return new Promise((resolve) => {
            const check = spawn("npx", ["localtunnel", "--version"], { stdio: "ignore" });
            check.on("error", () => resolve(false));
            check.on("exit", (code) => resolve(code === 0));
        });
    }
    installCommand() {
        return "npm install -g localtunnel";
    }
    async start(localPort, config) {
        const args = ["--port", String(localPort)];
        if (config.subdomain) {
            args.push("--subdomain", config.subdomain);
        }
        return new Promise((resolve, reject) => {
            const process = spawn("npx", ["localtunnel", ...args], {
                stdio: ["ignore", "pipe", "pipe"],
                shell: true
            });
            let publicUrl = "";
            let resolved = false;
            const timeout = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    reject(new Error("Localtunnel startup timeout"));
                }
            }, 30000);
            process.stdout?.on("data", (data) => {
                const output = data.toString();
                const urlMatch = output.match(/https?:\/\/[a-zA-Z0-9.-]+\.loca\.lt/);
                if (urlMatch && !publicUrl) {
                    publicUrl = urlMatch[0];
                    if (!resolved) {
                        resolved = true;
                        clearTimeout(timeout);
                        resolve({ publicUrl, process });
                    }
                }
            });
            process.stderr?.on("data", (data) => {
                console.error(chalk.gray(`[localtunnel] ${data.toString().trim()}`));
            });
            process.on("error", (err) => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(err);
                }
            });
            process.on("exit", (code) => {
                if (!resolved && code !== 0) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(new Error(`Localtunnel exited with code ${code}`));
                }
            });
        });
    }
}
export class CustomTunnelProvider extends BaseTunnelProvider {
    name = "custom";
    async isInstalled() {
        return true;
    }
    installCommand() {
        return "Configure custom tunnel in devgo.config.json";
    }
    async start(localPort, config) {
        if (!config.customUrl) {
            throw new Error("Custom tunnel requires customUrl in config");
        }
        const dummyProcess = spawn("sleep", ["infinity"], { detached: true });
        dummyProcess.unref();
        return { publicUrl: config.customUrl, process: dummyProcess };
    }
}
export function getTunnelProvider(name) {
    switch (name) {
        case "ngrok":
            return new NgrokTunnelProvider();
        case "localtunnel":
            return new LocaltunnelTunnelProvider();
        case "custom":
            return new CustomTunnelProvider();
        default:
            throw new Error(`Unknown tunnel provider: ${name}`);
    }
}
export async function checkTunnelProviders() {
    const providers = [
        new NgrokTunnelProvider(),
        new LocaltunnelTunnelProvider(),
        new CustomTunnelProvider(),
    ];
    const results = [];
    for (const provider of providers) {
        const installed = await provider.isInstalled();
        results.push({
            name: provider.name,
            installed,
            installCmd: provider.installCommand(),
        });
    }
    return results;
}
