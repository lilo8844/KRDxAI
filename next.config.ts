import type { NextConfig } from "next";
import { networkInterfaces } from "os";

// Helper to dynamically detect and whitelist all active local LAN IPs
const getLocalDevOrigins = () => {
  const origins = ["localhost", "127.0.0.1", "localhost:3000", "127.0.0.1:3000"];
  const nets = networkInterfaces();
  
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      // Find active IPv4 local network addresses (e.g., 192.168.x.x)
      if (net.family === "IPv4" && !net.internal) {
        origins.push(net.address);
        origins.push(`${net.address}:3000`);
      }
    }
  }
  return origins;
};

const nextConfig: NextConfig = {
  output: 'export',
  allowedDevOrigins: getLocalDevOrigins()
} as any;

export default nextConfig;
