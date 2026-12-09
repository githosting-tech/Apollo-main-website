// import { NextResponse } from "next/server";
// import { uploadToBlob, deleteFromBlob, ALLOWED_FOLDERS } from "@/lib/blob";
// import { getAdminSession } from "@/lib/auth";
// import { handleUpload } from "@vercel/blob/client";

// export const dynamic = "force-dynamic";

// export async function POST(request) {
//   try {
//     // 1. Verify admin session
//     const session = await getAdminSession();
//     if (!session) {
//       return NextResponse.json(
//         { success: false, message: "Unauthorized access. Please log in as an administrator." },
//         { status: 401 }
//       );
//     }

//     const contentType = request.headers.get("content-type") || "";

//     // 2. Direct client upload token authorization (for large files via @vercel/blob/client)
//     if (contentType.includes("application/json")) {
//       const body = await request.json();

//       const jsonResponse = await handleUpload({
//         body,
//         request,
//         onBeforeGenerateToken: async (pathname) => {
//           return {
//             allowedContentTypes: [
//               "image/jpeg",
//               "image/png",
//               "image/webp",
//               "image/gif",
//               "application/pdf",
//               "application/msword",
//               "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//             ],
//             maximumSizeInBytes: 25 * 1024 * 1024, // 25 MB
//             tokenPayload: JSON.stringify({
//               userId: session.id,
//               userEmail: session.email,
//             }),
//           };
//         },
//         onUploadCompleted: async ({ blob }) => {
//           console.log("Client upload completed:", blob.pathname);
//         },
//       });

//       return NextResponse.json(jsonResponse);
//     }

//     // 3. Standard FormData multipart upload
//     const formData = await request.formData();
//     const file = formData.get("file");
//     const folder = formData.get("folder") || "general";
//     const isDocument = formData.get("isDocument") === "true";

//     if (!file || typeof file === "string") {
//       return NextResponse.json(
//         { success: false, message: "File is required" },
//         { status: 400 }
//       );
//     }

//     const uploadedFile = await uploadToBlob(file, {
//       folder,
//       isDocument,
//     });

//     return NextResponse.json({
//       success: true,
//       message: "File uploaded successfully",
//       data: uploadedFile,
//     });
//   } catch (error) {
//     console.error("Upload error:", error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: error.message || "File upload failed",
//       },
//       { status: 500 }
//     );
//   }
// }

// export async function DELETE(request) {
//   try {
//     const session = await getAdminSession();
//     if (!session) {
//       return NextResponse.json(
//         { success: false, message: "Unauthorized access" },
//         { status: 401 }
//       );
//     }

//     const { searchParams } = new URL(request.url);
//     let url = searchParams.get("url");

//     if (!url) {
//       try {
//         const body = await request.json();
//         url = body?.url;
//       } catch {
//         // ignore json parse error if no body
//       }
//     }

//     if (!url) {
//       return NextResponse.json(
//         { success: false, message: "File URL is required" },
//         { status: 400 }
//       );
//     }

//     await deleteFromBlob(url);

//     return NextResponse.json({
//       success: true,
//       message: "File deleted successfully",
//     });
//   } catch (error) {
//     console.error("Delete error:", error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: error.message || "Failed to delete file",
//       },
//       { status: 500 }
//     );
//   }
// }










import { NextResponse } from "next/server";
import {
  uploadToBlob,
  deleteFromBlob,
} from "@/lib/blob";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";


export async function POST(request) {
  console.log("[UPLOAD-DEBUG] 1. POST route reached");

  try {
    console.log("[UPLOAD-DEBUG] 2. Checking admin session");

    const session = await getAdminSession();

    console.log("[UPLOAD-DEBUG] 3. Admin session check completed", {
      authenticated: !!session,
    });

    if (!session) {
      console.log("[UPLOAD-DEBUG] STOP: Unauthorized");

      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access. Please log in as an administrator.",
        },
        { status: 401 }
      );
    }

    console.log("[UPLOAD-DEBUG] 4. Reading FormData");

    const formData = await request.formData();

    console.log("[UPLOAD-DEBUG] 5. FormData received");

    const file = formData.get("file");
    const folder = formData.get("folder") || "general";
    const isDocument = formData.get("isDocument") === "true";

    console.log("[UPLOAD-DEBUG] 6. File details", {
      fileExists: !!file,
      isFile: !!file && typeof file !== "string",
      fileName: typeof file !== "string" ? file?.name : null,
      fileSize: typeof file !== "string" ? file?.size : null,
      fileType: typeof file !== "string" ? file?.type : null,
      folder,
      isDocument,
    });

    if (!file || typeof file === "string") {
      console.log("[UPLOAD-DEBUG] STOP: Invalid file");

      return NextResponse.json(
        {
          success: false,
          message: "File is required.",
        },
        { status: 400 }
      );
    }

    console.log("[UPLOAD-DEBUG] 7. Calling uploadToBlob");

    const uploadedFile = await uploadToBlob(file, {
      folder,
      isDocument,
    });

    console.log("[UPLOAD-DEBUG] 8. uploadToBlob completed", {
      uploadedFile,
    });

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully to GoDaddy storage.",
      data: uploadedFile,
    });

  } catch (error) {
    console.error("[UPLOAD-DEBUG] ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "File upload failed.",
      },
      {
        status: error.statusCode || 500,
      }
    );
  }
}


export async function DELETE(request) {
  try {
    // 1. Verify admin session
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    // 2. Get file URL
    const { searchParams } = new URL(request.url);

    let url = searchParams.get("url");

    if (!url) {
      try {
        const body = await request.json();
        url = body?.url;
      } catch {
        // No JSON body provided.
      }
    }

    if (!url) {
      return NextResponse.json(
        {
          success: false,
          message: "File URL is required.",
        },
        { status: 400 }
      );
    }

    // 3. Delete local GoDaddy file
    await deleteFromBlob(url);

    return NextResponse.json({
      success: true,
      message: "File deletion request completed.",
    });

  } catch (error) {
    console.error("GoDaddy delete error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to delete file.",
      },
      {
        status: error.statusCode || 500,
      }
    );
  }
}

