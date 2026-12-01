const subjectLogoFolder = "TestPortal/subjects";

async function requestCloudinary(action, fields) {
  const {
    CLOUDINARY_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_SECRET_KEY: apiSecret,
  } = process.env;

  if (!cloudName || !apiKey || !apiSecret) {
    throw Object.assign(new Error("Logo uploads are not configured."), { status: 503 });
  }

  const body = new FormData();
  for (const [field, value] of Object.entries(fields)) body.set(field, value);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/${action}`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}` },
    body,
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) throw new Error(`Cloudinary ${action} failed with status ${response.status}.`);
  return response.json();
}

const uploadSubjectLogo = (image, publicId) =>
  requestCloudinary("upload", {
    file: image,
    asset_folder: subjectLogoFolder,
    public_id: publicId,
    allowed_formats: "jpg,jpeg,png,webp",
    overwrite: "false",
  });

const deleteSubjectLogo = (publicId) =>
  requestCloudinary("destroy", { public_id: publicId, invalidate: "true" });

module.exports = { subjectLogoFolder, uploadSubjectLogo, deleteSubjectLogo };
