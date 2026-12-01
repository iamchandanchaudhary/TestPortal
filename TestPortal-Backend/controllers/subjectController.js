const { randomUUID } = require("node:crypto");
const Subject = require("../models/Subject");
const { subjectLogoFolder, uploadSubjectLogo, deleteSubjectLogo } = require("../config/cloudinary");

const presets = new Set(["book", "math", "physics", "chemistry", "biology", "computing", "geography", "history", "art", "business"]);
const maxLogoBytes = 2 * 1024 * 1024;
const requestError = (status, message) => Object.assign(new Error(message), { status });

function readSubject(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const about = body?.about === undefined ? undefined : body.about;
  const logo = body?.logo;

  if (!name || name.length > 100) {
    throw requestError(400, "Enter a subject name between 1 and 100 characters.");
  }

  if (about !== undefined && (typeof about !== "string" || about.trim().length > 500)) {
    throw requestError(400, "About must be 500 characters or fewer.");
  }

  if (logo !== undefined && logo !== null) {
    if (!logo || typeof logo !== "object" || Array.isArray(logo)) {
      throw requestError(400, "Choose a suggested logo or upload an image.");
    }
    if (logo.image !== undefined) {
      const image = typeof logo.image === "string"
        ? /^data:image\/(?:jpeg|png|webp);base64,([a-z\d+/]+={0,2})$/i.exec(logo.image)
        : null;
      if (!image || Buffer.byteLength(image[1], "base64") > maxLogoBytes) {
        throw requestError(400, "Choose a PNG, JPG, or WebP image up to 2 MB.");
      }
    } else if (!presets.has(logo.preset)) {
      throw requestError(400, "Choose one of the suggested logos.");
    }
  }

  return { name, nameKey: name.toLowerCase(), about: about?.trim(), logo };
}

function presentSubject({ _id, name, about, logo }) {
  return {
    _id,
    name,
    about: about || "",
    logo: logo?.url ? { url: logo.url } : logo?.preset ? { preset: logo.preset } : null,
  };
}

async function removeLogo(publicId) {
  if (!publicId) return;
  try {
    const { result } = await deleteSubjectLogo(publicId);
    if (result !== "ok" && result !== "not found") throw new Error("Cloudinary did not remove the logo.");
  } catch (error) {
    console.error("Subject logo cleanup failed:", publicId, error.message);
  }
}

async function removeUnattachedLogo(subjectId, publicId) {
  try {
    const saved = await Subject.exists({ _id: subjectId, "logo.publicId": publicId });
    if (!saved) await removeLogo(publicId);
  } catch (error) {
    console.error("Could not verify whether the uploaded subject logo is in use:", error.message);
  }
}

function sendSubjectError(res, error, message) {
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "That subject already exists." });
  }
  if (error.name === "VersionError" || error.name === "DocumentNotFoundError") {
    return res.status(409).json({ success: false, message: "The subject changed. Refresh the subject list and try again." });
  }
  if (error.status) {
    return res.status(error.status).json({ success: false, message: error.message });
  }
  console.error(message, error);
  return res.status(500).json({ success: false, message });
}

const listSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().select("name about logo").sort({ name: 1 }).lean();
    res.json({ success: true, subjects: subjects.map(presentSubject) });
  } catch (error) {
    sendSubjectError(res, error, "Failed to load subjects.");
  }
};

async function saveSubject(req, res) {
  const id = req.params.id;
  let uploadedId;
  let previousLogoId;
  let subject;
  let attemptedSave = false;

  try {
    const { name, nameKey, about, logo } = readSubject(req.body);
    await Subject.init();
    subject = id ? await Subject.findById(id) : new Subject({ _id: randomUUID(), createdAt: new Date() });
    if (!subject) throw requestError(404, "Subject not found.");

    const duplicate = await Subject.findByName(name).select("_id");
    if (duplicate && duplicate._id !== subject._id) {
      throw requestError(409, "That subject already exists.");
    }

    previousLogoId = subject.logo?.publicId;
    subject.set({ name, nameKey });
    if (about !== undefined) subject.about = about;

    if (logo?.image) {
      const publicId = `${subjectLogoFolder}/${randomUUID()}`;
      uploadedId = publicId;
      try {
        const asset = await uploadSubjectLogo(logo.image, publicId);
        if (!asset.secure_url?.startsWith("https://") || asset.public_id !== publicId) {
          throw new Error("Cloudinary did not return the expected image.");
        }
        subject.logo = { url: asset.secure_url, publicId };
      } catch (error) {
        if (error.status === 503) {
          uploadedId = undefined;
          throw error;
        }
        console.error("Subject logo upload failed:", error.message);
        throw requestError(502, "Could not upload the logo. Check the image and try again.");
      }
    } else if (logo !== undefined) {
      subject.logo = logo ? { preset: logo.preset } : null;
    }

    attemptedSave = true;
    await subject.save();
  } catch (error) {
    if (uploadedId && attemptedSave) {
      await removeUnattachedLogo(subject._id, uploadedId);
    } else {
      await removeLogo(uploadedId);
    }
    return sendSubjectError(res, error, id ? "Failed to update the subject." : "Failed to create the subject.");
  }

  if (previousLogoId !== subject.logo?.publicId) await removeLogo(previousLogoId);
  res.status(id ? 200 : 201).json({ success: true, subject: presentSubject(subject) });
}

const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) throw requestError(404, "Subject not found.");

    const removed = await Subject.findOneAndDelete({
      _id: subject._id,
      __v: subject.__v ?? { $exists: false },
    });
    if (!removed) throw requestError(409, "The subject changed. Refresh the subject list and try again.");

    await removeLogo(removed.logo?.publicId);
    res.json({ success: true });
  } catch (error) {
    sendSubjectError(res, error, "Failed to delete the subject.");
  }
};

module.exports = { listSubjects, createSubject: saveSubject, updateSubject: saveSubject, deleteSubject };
