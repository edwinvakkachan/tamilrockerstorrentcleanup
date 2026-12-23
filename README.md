# TamilRockers Torrent Cleanup

A Node.js automation that organizes torrents in qBittorrent and cleans up the torrents tagged with the current date. It also moves Malayalam PreDVD/HDCAM releases and TV episodes into their configured qBittorrent categories.

## What it does

When started, the application runs these steps in order:

1. Logs in to qBittorrent using the Web API.
2. Finds torrents tagged with today's date (UTC date in `YYYY-MM-DD` form) and identifies Malayalam releases marked `PreDVD`, `Pre-DVD`, `Pre DVD`, `Pre.DVD`, optional `Rip` variants, or `HDCAM`. Matching torrents receive the `predvd` tag and are assigned to category `2tbPreDVD`.
3. Sorts downloading torrents alphabetically.
4. Cleans up today's torrents. Resolution and torrent metadata analysis guide selection and deletion; incomplete metadata causes the cleanup pass to retry after 30 seconds.
5. Finds today's TV episode torrents and assigns them to category `Qbit2tbTV`.
6. Calls the success Home Assistant webhook. If the workflow throws an error, it calls the error webhook.

Status is written to the process console. There is no application message publishing queue.

## Requirements

- Node.js 20 or newer, or Docker with Docker Compose.
- qBittorrent with its Web UI/API enabled and reachable from the application.
- PostgreSQL when PreDVD cleanup queue insertion is in use. The database must contain `public.radarr_cleanup_queue` with columns `id`, `title`, `year`, `processed`, and `created_at`, plus a unique constraint on `(title, year)` for the upsert. The application does not create this table.
- Home Assistant webhook URLs are optional for running the torrent steps, but a missing or failing webhook will cause its retry attempts to fail and be logged.

## Configuration

Copy `.env.example` to `.env` and fill in the values:

| Variable | Purpose |
| --- | --- |
| `QBITIP` | qBittorrent Web UI base URL, including scheme and port, for example `http://192.168.1.10:8080`. |
| `QBITUSER` | qBittorrent Web UI username. |
| `QBITPASS` | qBittorrent Web UI password. |
| `DATABASE_URL` | PostgreSQL connection string used by the Radarr cleanup queue. |
| `HA_WEBHOOK_URL` | Home Assistant webhook called when the workflow completes successfully. |
| `HA_WEBHOOKError_URL` | Home Assistant webhook called when the workflow fails. The capitalization is intentional and must match exactly. |

Keep `.env` private; it is ignored by Git. Do not commit credentials or webhook IDs.

## Run locally

```sh
npm install
npm start
```

The entry point is `server.js`. The process exits after the workflow completes. If metadata is incomplete, it keeps retrying the cleanup pass every 30 seconds until it reports completion.

## Run with Docker Compose

Create `.env` in the project directory with the configuration above, then run:

```sh
docker compose up --build
```

The Compose service uses `restart: no`, so it runs as a one-shot job and does not restart automatically after it exits. The container needs network access to qBittorrent, PostgreSQL, and Home Assistant as configured.

## qBittorrent behavior

- The application uses qBittorrent's Web API and stores login cookies for the process lifetime.
- The current-date tag is calculated with `toISOString()`, which uses UTC.
- PreDVD/HDCAM classification also requires the torrent name to contain `Malayalam` or the standalone abbreviation `Mal`.
- TV episode matching includes common forms such as `S01E05`, `S01 EP`, `Season 1`, `1x05`, `Episode 05`, `EP05`, complete season packs, multi-episode labels, and volume numbers.
- Categories `2tbPreDVD` and `Qbit2tbTV` must exist in qBittorrent if category assignment is expected to succeed.
- Before deleting a filtered torrent, its magnet, byte size, detected audio languages, filename quality label, seeders, leechers, torrent name, and type (`predvd`, `hdcam`, or `normal`) are saved in `public.magnets`. Languages, quality, and type are inferred from the torrent name; seed and peer counts come from qBittorrent.
- At startup, rows in `public.magnets` with `created_at` more than 90 days old are deleted.

## Project layout

```text
server.js                         Workflow entry point
qbittorrent/qb.js                 qBittorrent API client and login
qbittorrent/predvd.js             PreDVD/HDCAM tagging and category assignment
qbittorrent/torrentCleanUp.js     Today's torrent cleanup workflow
qbittorrent/moveTodayShowsToTV.js TV torrent detection and category assignment
sortqbit.js                       Alphabetical ordering of downloading torrents
resolutionAnalyzer.js             Resolution analysis used during cleanup
radarrCleanupQueue.js             PostgreSQL Radarr cleanup queue insertion
db/pool.js                        PostgreSQL connection pool
homeassitant/                     Retry and Home Assistant webhook helpers
```

## Troubleshooting

- **qBittorrent login or API errors:** Check `QBITIP`, credentials, Web UI access, and connectivity from the host/container.
- **No torrents selected:** Confirm the torrent has the current UTC date tag. PreDVD/HDCAM selection also requires a Malayalam name marker.
- **Category assignment errors:** Create the expected categories in qBittorrent and check the application logs.
- **Radarr queue insertion errors:** Verify the PostgreSQL connection and that `public.radarr_cleanup_queue` and its `(title, year)` unique constraint exist.
- **Home Assistant webhook errors:** Check each webhook URL and network access. The application retries webhook calls up to five times with a 30-second delay.

## Development

The project uses ES modules (`"type": "module"`). Start the workflow with `npm start`. The package's `test` script is currently a placeholder and does not run a test suite.
