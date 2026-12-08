
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TEST_DIR = path.join(
  process.cwd(),
  "public",
  "assets",
  "uploads",
  "_storage-test"
);

const TEST_FILE = path.join(TEST_DIR, "godaddy-storage-check.txt");

export async function POST() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await fs.mkdir(TEST_DIR, { recursive: true });

    const testContent = `GoDaddy storage test successful.
Created: ${new Date().toISOString()}
`;

    await fs.writeFile(TEST_FILE, testContent, "utf8");

    const readContent = await fs.readFile(TEST_FILE, "utf8");

    return NextResponse.json({
      success: true,
      message: "GoDaddy storage is writable and readable!",
      fileCreated: true,
      fileReadable: readContent === testContent,
      publicPath: "/assets/uploads/_storage-test/godaddy-storage-check.txt",
    });
  } catch (error) {
    console.error("Storage test error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Storage test failed",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const content = await fs.readFile(TEST_FILE, "utf8");

    return NextResponse.json({
      success: true,
      message: "Previously uploaded test file still exists!",
      fileExists: true,
      content,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Test file not found. It may not exist or may have been removed.",
        error: error.code || error.message,
      },
      { status: 404 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await fs.rm(TEST_DIR, { recursive: true, force: true });

    return NextResponse.json({
      success: true,
      message: "Test files cleaned up successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Cleanup failed",
      },
      { status: 500 }
    );
  }
}

