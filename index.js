import { serve } from "bun";
import "dotenv/config";

const API_KEY = process.env.STEAM_API_KEY;

if (!API_KEY) {
	console.error("❌ Brak STEAM_API_KEY w pliku .env");
	process.exit(1);
}

async function getVanityID(name) {
	const url = `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${API_KEY}&vanityurl=${name}`;

	const res = await fetch(url);
	return res.json();
}

async function getProfile(id64) {
	const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${API_KEY}&steamids=${id64}`;

	const res = await fetch(url);
	return res.json();
}

serve({
	port: 3001,
	async fetch(req) {
		const url = new URL(req.url);
		console.log(url.pathname);
		if (url.pathname === "/api/resolve") {
			const name = url.searchParams.get("name");
			if (!name)
				return new Response(JSON.stringify({ error: "Brak parametru name" }), {
					status: 400,
				});

			const data = await getVanityID(name);

			return Response.json(data, {
				headers: {
					"Access-Control-Allow-Origin": "*",
					"Access-Control-Allow-Methods": "GET",
				},
			});
		}

		if (url.pathname === "/api/profile") {
			const id = url.searchParams.get("id");
			if (!id)
				return new Response(JSON.stringify({ error: "Brak parametru id" }), {
					status: 400,
				});

			const data = await getProfile(id);
			return Response.json(data, {
				headers: {
					"Access-Control-Allow-Origin": "*",
					"Access-Control-Allow-Methods": "GET",
				},
			});
		}

		return new Response("Śmiga");
	},
});

console.log("Backend Bun działa na http://localhost:3001");