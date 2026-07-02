import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const imagesDir = path.join(process.cwd(), "public", "images");
    
    if (!fs.existsSync(imagesDir)) {
      return NextResponse.json([]);
    }

    const files = fs.readdirSync(imagesDir);
    
    // Filter for image files (.jfif, .jpg, .jpeg, .png, .svg)
    const imageExtensions = [".jfif", ".jpg", ".jpeg", ".png", ".svg"];
    const imageFiles = files
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        const name = file.toLowerCase();
        
        // Exclude fragment-breaking names, book covers, logo, and classic-art study illustrations
        if (
          file.startsWith("#") ||
          name.includes("classic-art") ||
          name.startsWith("cover_") ||
          name.includes("logo")
        ) {
          return false;
        }
        
        return imageExtensions.includes(ext);
      })
      .map((file) => `/images/${file}`);

    return NextResponse.json(imageFiles);
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to read avatars" }, { status: 500 });
  }
}
