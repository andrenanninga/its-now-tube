import { Database } from "bun:sqlite";

const db = new Database("db.sqlite");

db.run(
	"CREATE TABLE IF NOT EXISTS videos (id INTEGER PRIMARY KEY AUTOINCREMENT, time TEXT UNIQUE, video_id TEXT, start_timestamp INTEGER, end_timestamp INTEGER)"
);

export class ClientResponse extends Response {
	constructor(body?: BodyInit, init?: ResponseInit) {
		super(body, init);
		this.headers.set("Access-Control-Allow-Origin", "*");
		this.headers.set("Access-Control-Allow-Methods", "OPTIONS, GET, PUT, DELETE");
		this.headers.set("Access-Control-Allow-Headers", "Content-Type");
	}
}

const server = Bun.serve({
	port: 3000,
	routes: {
		'/api/videos': {
			OPTIONS: () => {
				return new ClientResponse(undefined, {
					status: 204
				})
			},
			GET: () => {
				const videos = db.query("SELECT * FROM videos").all();

				return new ClientResponse(
					JSON.stringify(videos),
					{
						headers: { "Content-Type": "application/json" },
					}
				);
			},
			POST: async (req) => {
				const video = await req.json();

				try {
					db.run(
						"INSERT INTO videos (time, video_id, start_timestamp, end_timestamp) VALUES (?, ?, ?, ?)",
						[video.time, video.video_id, video.start_timestamp, video.end_timestamp]
					);
				} catch (e) {
					return new ClientResponse("Time already exists", { status: 409 });
				}

				return new ClientResponse("OK");
			},
		},
		'/api/videos/:id': {
			OPTIONS: () => {
				return new ClientResponse(undefined, {
					status: 204
				})
			},
			DELETE: async (req) => {
				const id = req.params.id!

				db.run("DELETE FROM videos WHERE id = ?", [id]);

				return new ClientResponse("OK");
			},
			PUT: async (req) => {
				const id = req.params.id!
				const video = await req.json();

				try {
					db.run(
						"UPDATE videos SET time = ?, video_id = ?, start_timestamp = ?, end_timestamp = ? WHERE id = ?",
						[video.time, video.video_id, video.start_timestamp, video.end_timestamp, id]
					);
				} catch (e) {
					return new ClientResponse("Time already exists", { status: 409 });
				}

				return new ClientResponse("OK");
			}
		}
	},
	fetch(req) {
		console.log(`> ${req.url}`)
		return new ClientResponse("Not Found", { status: 404 });
	},
})

console.log(`Listening on http://localhost:${server.port}`);
