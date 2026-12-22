import { Url } from "../models/url.models.js";
import { generateRandomMix, isValidUrl } from "../utils/helpers.js";
import { BASE_URL } from "../config/env.js";

const RESERVED = ["short", "auth", "url", "getmyurls", "api", "admin"];

const createShortUrl = async (req, res) => {
  try {
    const originalUrl = req.body?.url;
    const customCode = req.body?.customCode;

    if (!originalUrl) {
      return res.status(400).json({ error: "url is required" });
    }
    if (typeof originalUrl !== "string") {
      return res.status(400).json({ error: "url must be a string" });
    }
    if (!isValidUrl(originalUrl)) {
      return res.status(400).json({ error: "url is not valid" });
    }

    // custom naam diya hai to pehle uska check
    if (customCode !== undefined && customCode !== "") {
      if (typeof customCode !== "string") {
        return res.status(400).json({ error: "custom name must be a string" });
      }
      if (!/^[A-Za-z0-9-]{3,30}$/.test(customCode)) {
        return res.status(400).json({
          error: "custom name: 3-30 characters, only letters, numbers and -",
        });
      }
      if (RESERVED.includes(customCode.toLowerCase())) {
        return res.status(400).json({ error: "this name is reserved" });
      }
    }

    const findUrl = await Url.findOne({ originalUrl, owner: req.user._id });

    // custom naam wala raasta
    if (customCode) {
      if (findUrl) {
        return res.status(409).json({
          error: "you already have a short link for this URL",
          shortUrl: `${BASE_URL}/short/${findUrl.shortcode}`,
        });
      }
      try {
        await Url.create({
          originalUrl,
          shortcode: customCode,
          owner: req.user._id,
        });
        return res.status(201).json({
          shortUrl: `${BASE_URL}/short/${customCode}`,
        });
      } catch (error) {
        if (error.code === 11000 && error.keyPattern?.shortcode) {
          return res.status(409).json({ error: "this name is already taken" });
        }
        throw error;
      }
    }

    // custom naam nahi diya: pehle jaisa random
    if (findUrl) {
      return res.status(200).json({
        shortUrl: `${BASE_URL}/short/${findUrl.shortcode}`,
      });
    }

    for (let attempts = 0; attempts < 5; attempts++) {
      const shortcode = generateRandomMix(6);
      try {
        await Url.create({ originalUrl, shortcode, owner: req.user._id });
        return res.status(201).json({
          shortUrl: `${BASE_URL}/short/${shortcode}`,
        });
      } catch (error) {
        if (error.code === 11000 && error.keyPattern?.shortcode) {
          continue;
        }

        if (error.code === 11000 && error.keyPattern?.originalUrl) {
          const existing = await Url.findOne({
            originalUrl,
            owner: req.user._id,
          });
          return res.status(200).json({
            shortUrl: `${BASE_URL}/short/${existing.shortcode}`,
          });
        }

        throw error;
      }
    }

    return res.status(500).json({
      error: "Could not generate a unique shortcode",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
const showShortCode = async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlData = await Url.findOneAndUpdate(
      { shortcode },
      { $inc: { count: 1 } },
      { returnDocument: "after" },
    );
    if (!urlData) {
      return res.status(404).json({ error: "short URL not found" });
    }

    res.redirect(`${urlData.originalUrl}`);
  } catch (error) {
    console.error("Error redirecting short URL:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getMyUrls = async (req, res) => {
  try {
    const userId = req.user._id;
    const showUrls = await Url.find({ owner: userId }).select(
      "originalUrl shortcode count createdAt",
    );
    return res.status(200).json({ showUrls });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export { createShortUrl, showShortCode, getMyUrls };
