function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  console.log("📥 Incoming request:", req.method); // DEBUG

  if (req.method !== "POST") {
    console.log("❌ Invalid method");
    return res.status(405).json({ error: "Only POST requests allowed" });
  }

  const { url } = req.body;
  console.log("🔗 URL received:", url); // DEBUG

  if (!url || !isValidUrl(url)) {
    console.log("❌ Invalid URL");
    return res.status(400).json({
      error: "Please enter a valid URL starting with http:// or https://"
    });
  }

  try {
    console.log("🌐 Fetching website..."); // DEBUG

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (SEO Analyzer Bot)"
      }
    });

    console.log("📡 Fetch status:", response.status); // DEBUG

    if (!response.ok) {
      console.log("❌ Website not reachable");
      return res.status(400).json({
        error: "Website not reachable"
      });
    }

    const html = await response.text();

    if (!html || html.length === 0) {
      console.log("❌ Empty HTML");
      return res.status(400).json({
        error: "Empty HTML response"
      });
    }

    console.log("✅ HTML fetched successfully"); // DEBUG

    let score = 0;
    const feedback = [];

    /* ---------------- TITLE ---------------- */
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : null;

    if (title) {
      score += 15;
      feedback.push("Title tag present");

      if (title.length >= 50 && title.length <= 60) {
        score += 10;
        feedback.push("Title length is optimal");
      } else {
        feedback.push("Title length should be 50–60 characters");
      }
    } else {
      feedback.push("Title tag missing");
    }

    /* ---------------- META DESCRIPTION ---------------- */
    const descMatch = html.match(
      /<meta\s+name=["']description["']\s+content=["'](.*?)["']/i
    );
    const description = descMatch ? descMatch[1] : null;

    if (description) {
      score += 15;
      feedback.push("Meta description present");

      if (description.length >= 150 && description.length <= 160) {
        score += 10;
        feedback.push("Meta description length is optimal");
      } else {
        feedback.push("Meta description length should be 150–160 characters");
      }
    } else {
      feedback.push("Meta description missing");
    }

    /* ---------------- HTTPS ---------------- */
    if (url.startsWith("https://")) {
      score += 10;
      feedback.push("Website uses HTTPS");
    } else {
      feedback.push("Website does not use HTTPS");
    }

    /* ---------------- VIEWPORT ---------------- */
    if (/<meta\s+name=["']viewport["']/i.test(html)) {
      score += 10;
      feedback.push("Viewport meta tag found (mobile friendly)");
    } else {
      feedback.push("Viewport meta tag missing");
    }

    /* ---------------- H1 TAG ---------------- */
    const h1Tags = html.match(/<h1\b[^>]*>/gi) || [];
    if (h1Tags.length === 1) {
      score += 10;
      feedback.push("Single H1 tag present");
    } else if (h1Tags.length > 1) {
      feedback.push("Multiple H1 tags found");
    } else {
      feedback.push("H1 tag missing");
    }

    /* ---------------- IMAGES ALT ---------------- */
    const images = html.match(/<img\b[^>]*>/gi) || [];
    const missingAlt = images.filter(
      img => !/alt\s*=\s*["'][^"']*["']/i.test(img)
    );

    if (images.length > 0 && missingAlt.length === 0) {
      score += 10;
      feedback.push("All images have alt attributes");
    } else if (missingAlt.length > 0) {
      feedback.push(`${missingAlt.length} images missing alt attributes`);
    }

    /* ---------------- FAVICON ---------------- */
    if (/<link\s+rel=["'](icon|shortcut icon)["']/i.test(html)) {
      score += 5;
      feedback.push("Favicon present");
    } else {
      feedback.push("Favicon missing");
    }

    /* ---------------- CHARSET ---------------- */
    if (/<meta\s+charset=["']utf-8["']/i.test(html)) {
      score += 5;
      feedback.push("UTF-8 charset declared");
    } else {
      feedback.push("Charset meta tag missing");
    }

    /* ---------------- META KEYWORDS ---------------- */
    if (/<meta\s+name=["']keywords["']/i.test(html)) {
      score += 5;
      feedback.push("Meta keywords tag present");
    } else {
      feedback.push("Meta keywords tag missing");
    }

    /* ---------------- WORD COUNT ---------------- */
    const textContent = html.replace(/<[^>]*>/g, " ");
    const wordCount = textContent.trim().split(/\s+/).length;

    if (wordCount > 300) {
      score += 10;
      feedback.push("Sufficient content length");
    } else {
      feedback.push("Low content word count");
    }

    score = Math.min(score, 100);

    console.log("✅ SEO analysis completed. Score:", score); // DEBUG

    res.status(200).json({
      url,
      seo: {
        title,
        titleLength: title ? title.length : 0,
        metaDescription: description,
        metaDescriptionLength: description ? description.length : 0,
        wordCount
      },
      score,
      feedback
    });

  } catch (err) {
    console.error("🔥 Server error:", err); // DEBUG
    res.status(500).json({
      error: "Server error while analyzing website"
    });
  }
}
