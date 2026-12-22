import { qb } from "./qb.js";

async function renameFilesForTorrents(torrents) {
  for (const torrent of torrents) {
    const { data: files } = await qb.get(
      "/api/v2/torrents/files",
      { params: { hash: torrent.hash } }
    );

    for (const file of files) {
      const cleanedName = file.name.replace(
        /^www\.1TamilMV\.gs\s*-\s*/i,
        ""
      );

      if (cleanedName !== file.name) {
        await qb.post(
          "/api/v2/torrents/rename",
          new URLSearchParams({
            hash: torrent.hash,
            name: cleanedName
          })
        );

        console.log(`Renamed: ${file.name} -> ${cleanedName}`);
      }
    }
  }
}

export async function selectPredvd() {
  const today = new Date().toISOString().split("T")[0];

  // Get torrents filtered by tag.
  const { data: torrents } = await qb.get("/api/v2/torrents/info", {
    params: {
      tag: today
    }
  });

  if (!torrents.length) {
    console.log("No PreDVD torrents found for today");
    return;
  }

  // Identify Malayalam PreDVD torrents.
  const showTorrents = torrents.filter(t => {
    const name = t.name.toLowerCase();

    const isMalayalam =
      /\bmalayalam\b/i.test(name) ||
      /\bmal\b/i.test(name);

    // TamilRockers releases use several spellings, sometimes with a Rip suffix.
    const isPreDVD = /\b(?:pre[\s._-]?dvd(?:[\s._-]?rip)?|hdcam)\b/i.test(name);

    return isMalayalam && isPreDVD;
  });

  // await renameFilesForTorrents(showTorrents);

  if (!showTorrents.length) {
    console.log("No PreDVD shows found for today");
    return;
  }

  const hashes = showTorrents.map(t => t.hash).join("|");

  await qb.post(
    "/api/v2/torrents/addTags",
    new URLSearchParams({
      hashes,
      tags: "predvd"
    })
  );

  await qb.post(
    "/api/v2/torrents/setCategory",
    new URLSearchParams({
      hashes,
      category: "2tbPreDVD"
    })
  );

  console.log(`Moved ${showTorrents.length} PreDVD torrents to 2tbPreDVD`);
}
