import { v2 as cloudinary } from "cloudinary";

export function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export async function uploadImageBuffer(buffer: Buffer, folder = "ncryards/properties") {
  configureCloudinary();
  return new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (err, result) => {
      if (err || !result) reject(err ?? new Error("Upload failed"));
      else resolve({ secure_url: result.secure_url });
    });
    stream.end(buffer);
  });
}
