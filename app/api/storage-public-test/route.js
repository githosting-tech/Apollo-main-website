
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Only authenticated admins can run this test.
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "assets",
      "uploads",
      "_storage-test"
    );

    const filename = "storage-test.png";
    const destination = path.join(uploadDir, filename);

    // A tiny, valid 2x2 PNG test image.
    const imageBuffer = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNkWJDCwMDAxMDAwMDAAAAL9gEIUW+1NAAAAABJRU5ErkJggg==",
      "base64"
    );

    console.log("[PUBLIC-TEST] CWD:", process.cwd());
    console.log("[PUBLIC-TEST] Directory:", uploadDir);
    console.log("[PUBLIC-TEST] Destination:", destination);

    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(destination, imageBuffer);

    const saved = await fs.readFile(destination);

    console.log("[PUBLIC-TEST] Saved bytes:", saved.length);

    return NextResponse.json({
      success: true,
      message: "Test image created successfully.",
      fileExists: saved.length > 0,
      fileSize: saved.length,
      filesystemPath: destination,
      publicUrl: "/assets/uploads/_storage-test/storage-test.png",
    });
  } catch (error) {
    console.error("[PUBLIC-TEST] Error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
