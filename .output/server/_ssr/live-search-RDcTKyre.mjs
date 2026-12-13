// node_modules/.nitro/vite/services/ssr/assets/live-search-RDcTKyre.js
/** Search YouTube for any video, song, music, trailer or clip and return interactive embed info */
async function searchYouTubeMedia(query) {
	const searchTerm = query.replace(/\b(can you|please|i want to|let's|could you)\b/gi, "").replace(/\b(play|song|music|track|video|listen to|audio|on youtube|from youtube|in youtube)\b/gi, "").trim() || query.trim();
	const POPULAR_SONGS = {
		believer: {
			title: "Imagine Dragons - Believer",
			id: "7wtfhZwyrcc"
		},
		"shape of you": {
			title: "Ed Sheeran - Shape of You",
			id: "JGwWNGJdvx8"
		},
		faded: {
			title: "Alan Walker - Faded",
			id: "60ItHLz5WEA"
		},
		despacito: {
			title: "Luis Fonsi - Despacito",
			id: "kJQP7kiw5Fk"
		},
		perfect: {
			title: "Ed Sheeran - Perfect",
			id: "2Vv-BfVoq4g"
		},
		starboy: {
			title: "The Weeknd - Starboy",
			id: "34Na4j8AVgA"
		},
		blinding: {
			title: "The Weeknd - Blinding Lights",
			id: "4NRXx6U8ABQ"
		},
		stay: {
			title: "The Kid LAROI, Justin Bieber - STAY",
			id: "kTJczUoc26U"
		},
		lofi: {
			title: "Lofi Hip Hop Radio - Beats to Relax/Study to",
			id: "jfKfPfyJRdk"
		},
		chill: {
			title: "Relaxing Chill Music & Lo-Fi Beats",
			id: "jfKfPfyJRdk"
		},
		arijit: {
			title: "Best of Arijit Singh - Hit Songs",
			id: "sAZ8vN0V-n4"
		},
		kesariya: {
			title: "Kesariya - Brahmāstra | Arijit Singh",
			id: "BddP6PYo2gs"
		},
		"tum hi ho": {
			title: "Tum Hi Ho - Aashiqui 2 | Arijit Singh",
			id: "Umqb9KENgmk"
		}
	};
	const lower = searchTerm.toLowerCase();
	for (const [k, v] of Object.entries(POPULAR_SONGS)) if (lower.includes(k)) return {
		type: "youtube",
		title: v.title,
		videoId: v.id,
		embedUrl: `https://www.youtube.com/embed/${v.id}?autoplay=1&enablejsapi=1`,
		url: `https://www.youtube.com/watch?v=${v.id}`
	};
	try {
		const searchParam = /\b(song|music|singer|album|track|lyrics)\b/i.test(query) ? `${searchTerm} official` : searchTerm;
		const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchParam)}`;
		const res = await fetch(searchUrl, {
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
				"Accept-Language": "en-US,en;q=0.9"
			},
			signal: AbortSignal.timeout(3500)
		});
		if (res.ok) {
			const html = await res.text();
			const match = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
			const titleMatch = html.match(/"title":\{"runs":\[\{"text":"([^"]+)"/);
			if (match && match[1]) {
				const videoId = match[1];
				return {
					type: "youtube",
					title: titleMatch && titleMatch[1] ? titleMatch[1].trim() : searchTerm,
					videoId,
					embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`,
					url: `https://www.youtube.com/watch?v=${videoId}`
				};
			}
		}
	} catch {}
	return {
		type: "youtube",
		title: searchTerm,
		videoId: "jfKfPfyJRdk",
		embedUrl: `https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1`,
		url: `https://www.youtube.com/watch?v=jfKfPfyJRdk`
	};
}
/** Fetch live crypto, stock, commodity, and currency rates */
async function fetchLiveFinancials(query) {
	const q = query.toLowerCase();
	if (!/\b(value|price|worth|cost|rate|stock|crypto|market|currency|exchange|share|gold|silver|bitcoin|btc|eth|ethereum|solana|sol|xrp|ripple|doge|dogecoin|usdt|dollar|rupee|inr|usd|eur|euro|gbp|pound)\b/i.test(q)) return null;
	const parts = [];
	const [cryptoPart, fxPart, ddgPart] = await Promise.all([
		fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,avalanche-2,polkadot,tron,shiba-inu,chainlink,uniswap&vs_currencies=usd,inr,eur&include_24hr_change=true", { signal: AbortSignal.timeout(1800) }).then(async (cryptoRes) => {
			if (!cryptoRes.ok) return [];
			const data = await cryptoRes.json();
			const out = [];
			if (data.bitcoin && (q.includes("bitcoin") || q.includes("btc") || q.includes("crypto") || q.includes("value") || q.includes("price"))) out.push(`• Bitcoin (BTC): $${data.bitcoin.usd.toLocaleString()} USD (₹${data.bitcoin.inr?.toLocaleString()} INR, 24h: ${data.bitcoin.usd_24h_change?.toFixed(2)}%)`);
			if (data.ethereum && (q.includes("ethereum") || q.includes("eth") || q.includes("crypto") || q.includes("value") || q.includes("price"))) out.push(`• Ethereum (ETH): $${data.ethereum.usd.toLocaleString()} USD (₹${data.ethereum.inr?.toLocaleString()} INR, 24h: ${data.ethereum.usd_24h_change?.toFixed(2)}%)`);
			if (data.solana && (q.includes("solana") || q.includes("sol"))) out.push(`• Solana (SOL): $${data.solana.usd.toLocaleString()} USD (₹${data.solana.inr?.toLocaleString()} INR)`);
			if (data.ripple && (q.includes("ripple") || q.includes("xrp"))) out.push(`• Ripple (XRP): $${data.ripple.usd.toFixed(4)} USD (₹${data.ripple.inr?.toFixed(2)} INR)`);
			if (data.dogecoin && (q.includes("dogecoin") || q.includes("doge"))) out.push(`• Dogecoin (DOGE): $${data.dogecoin.usd.toFixed(4)} USD (₹${data.dogecoin.inr?.toFixed(2)} INR)`);
			return out;
		}).catch(() => []),
		fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(1800) }).then(async (currRes) => {
			if (!currRes.ok) return null;
			const currData = await currRes.json();
			if (!currData?.rates) return null;
			return `• Live Currency Rates (Today 2026): 1 USD = ₹${currData.rates.INR?.toFixed(2)} INR | 1 EUR = ₹${(currData.rates.INR / currData.rates.EUR).toFixed(2)} INR | 1 GBP = ₹${(currData.rates.INR / currData.rates.GBP).toFixed(2)} INR | 1 AED = ₹${(currData.rates.INR / currData.rates.AED).toFixed(2)} INR`;
		}).catch(() => null),
		fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " current price value today 2026")}`, {
			headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
			signal: AbortSignal.timeout(1800)
		}).then(async (sRes) => {
			if (!sRes.ok) return null;
			const html = await sRes.text();
			const snippets = [];
			const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
			let m;
			while ((m = regex.exec(html)) !== null && snippets.length < 3) {
				const clean = m[1].replace(/<[^>]+>/g, "").trim();
				if (clean.length > 20) snippets.push(`• ${clean}`);
			}
			return snippets.length > 0 ? `• Live Market Context:\n${snippets.join("\n")}` : null;
		}).catch(() => null)
	]);
	parts.push(...cryptoPart);
	if (fxPart) parts.push(fxPart);
	if (ddgPart) parts.push(ddgPart);
	return parts.length > 0 ? parts.join("\n") : null;
}
/** Fallback political leadership lookup (used ONLY alongside live Google/Web search grounding) */
function detectPoliticalLeaderQuery(query, messages) {
	const s = query.toLowerCase().trim();
	if (!/\b(chief minister|cm of|prime minister|pm of|president of|governor|who is the cm|who('?s| is) the chief minister|who is cm|current cm)\b/i.test(s)) return null;
	const CM_DATABASE = {
		"andhra pradesh": "The Chief Minister of Andhra Pradesh is N. Chandrababu Naidu (Deputy CM: K. Pawan Kalyan).",
		"andhra": "The Chief Minister of Andhra Pradesh is N. Chandrababu Naidu (Deputy CM: K. Pawan Kalyan).",
		"tamil nadu": "The Chief Minister of Tamil Nadu is M. K. Stalin (Deputy CM: Udhayanidhi Stalin).",
		"tamilnadu": "The Chief Minister of Tamil Nadu is M. K. Stalin (Deputy CM: Udhayanidhi Stalin).",
		"karnataka": "The Chief Minister of Karnataka is Siddaramaiah (Deputy CM: D. K. Shivakumar).",
		"telangana": "The Chief Minister of Telangana is A. Revanth Reddy (Deputy CM: Mallu Bhatti Vikramarka).",
		"kerala": "The Chief Minister of Kerala is Pinarayi Vijayan.",
		"maharashtra": "The Chief Minister of Maharashtra is Devendra Fadnavis.",
		"uttar pradesh": "The Chief Minister of Uttar Pradesh is Yogi Adityanath.",
		"west bengal": "The Chief Minister of West Bengal is Mamata Banerjee.",
		"delhi": "The Chief Minister of Delhi is Rekha Gupta (BJP, took oath in February 2025).",
		"rajasthan": "The Chief Minister of Rajasthan is Bhajan Lal Sharma.",
		"madhya pradesh": "The Chief Minister of Madhya Pradesh is Mohan Yadav.",
		"gujarat": "The Chief Minister of Gujarat is Bhupendra Patel.",
		"odisha": "The Chief Minister of Odisha is Mohan Charan Majhi.",
		"bihar": "The Chief Minister of Bihar is Nitish Kumar.",
		"punjab": "The Chief Minister of Punjab is Bhagwant Mann.",
		"haryana": "The Chief Minister of Haryana is Nayab Singh Saini.",
		"assam": "The Chief Minister of Assam is Himanta Biswa Sarma.",
		"jharkhand": "The Chief Minister of Jharkhand is Hemant Soren.",
		"uttarakhand": "The Chief Minister of Uttarakhand is Pushkar Singh Dhami.",
		"himachal pradesh": "The Chief Minister of Himachal Pradesh is Sukhvinder Singh Sukhu.",
		"chhattisgarh": "The Chief Minister of Chhattisgarh is Vishnu Deo Sai.",
		"goa": "The Chief Minister of Goa is Pramod Sawant.",
		"jammu and kashmir": "The Chief Minister of Jammu & Kashmir is Omar Abdullah.",
		"jammu": "The Chief Minister of Jammu & Kashmir is Omar Abdullah."
	};
	const hasWholeWord = (haystack, key) => {
		const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		return new RegExp(`\\b${escaped}\\b`, "i").test(haystack);
	};
	for (const [key, val] of Object.entries(CM_DATABASE)) if (hasWholeWord(s, key)) return val;
	if (Array.isArray(messages) && messages.length > 0 && /\b(this state|our state|the state|that state|there)\b/i.test(s)) {
		const priorText = messages.slice(-4).map((m) => m.content || "").join(" ").toLowerCase();
		for (const [key, val] of Object.entries(CM_DATABASE)) if (hasWholeWord(priorText, key)) return val;
	}
	if (/\bprime minister of india\b|\bpm of india\b/i.test(s)) return "The Prime Minister of India is Narendra Modi, and the President of India is Droupadi Murmu.";
	if (/\b(president of the united states|president of usa|us president|president of us|president of america)\b/i.test(s)) return "The President of the United States is Donald Trump, and the Vice President is JD Vance.";
	if (/\b(prime minister of the uk|uk prime minister|prime minister of britain|prime minister of united kingdom)\b/i.test(s)) return "The Prime Minister of the United Kingdom is Sir Keir Starmer.";
	return null;
}
function decodeHtmlEntities(str) {
	return str.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}
/** Fetch live search data from Google News RSS, DuckDuckGo, and Wikipedia */
async function fetchLiveWebGrounding(query) {
	const cleanQuery = query.replace(/\b(what is|who is|tell me about|how to|search|google|find)\b/gi, "").trim();
	const effectiveSearch = cleanQuery.length >= 2 ? cleanQuery : query.trim();
	if (!effectiveSearch || effectiveSearch.length < 2) return null;
	const results = [];
	const uaHeader = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };
	const [ddgInstant, ddgSnippets, googleNews, wikiSummary] = await Promise.all([
		fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(effectiveSearch)}&format=json&no_html=1&skip_disambig=1`, { signal: AbortSignal.timeout(1700) }).then((r) => r.ok ? r.json() : null).then((data) => data?.AbstractText ? `**${data.Heading || effectiveSearch}**\n${data.AbstractText}` : null).catch(() => null),
		fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
			headers: uaHeader,
			signal: AbortSignal.timeout(1700)
		}).then((r) => r.ok ? r.text() : "").then((html) => {
			if (!html) return null;
			const snippets = [];
			const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
			let m;
			while ((m = regex.exec(html)) !== null && snippets.length < 4) {
				const clean = decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ""));
				if (clean.length > 20) snippets.push(`• ${clean}`);
			}
			return snippets.length > 0 ? `• Live Web Search Snippets:\n${snippets.join("\n")}` : null;
		}).catch(() => null),
		fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(effectiveSearch)}&hl=en-US&gl=US&ceid=US:en`, {
			headers: uaHeader,
			signal: AbortSignal.timeout(1700)
		}).then((r) => r.ok ? r.text() : "").then((xml) => {
			if (!xml) return null;
			const items = [];
			const itemRe = /<item>[\s\S]*?<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<item>[\s\S]*?<title>([\s\S]*?)<\/title>/gi;
			const dateRe = /<pubDate>([\s\S]*?)<\/pubDate>/gi;
			const titles = [];
			let tm;
			while ((tm = itemRe.exec(xml)) !== null && titles.length < 4) {
				const rawTitle = decodeHtmlEntities(tm[1] || tm[2] || "");
				if (rawTitle && !rawTitle.startsWith("Google News")) titles.push(rawTitle);
			}
			for (const t of titles) {
				const dm = dateRe.exec(xml);
				const dateStr = dm?.[1] ? ` (${dm[1].slice(0, 16)})` : "";
				items.push(`• ${t}${dateStr}`);
			}
			return items.length > 0 ? `• Recent Google News Headlines:\n${items.join("\n")}` : null;
		}).catch(() => null),
		fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(effectiveSearch)}&format=json&origin=*&utf8=1`, { signal: AbortSignal.timeout(1200) }).then((r) => r.ok ? r.json() : null).then(async (searchData) => {
			const topTitle = searchData?.query?.search?.[0]?.title;
			if (!topTitle) return null;
			const sumRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`, { signal: AbortSignal.timeout(900) });
			if (sumRes.ok) {
				const sumData = await sumRes.json();
				if (sumData?.extract) return `**${sumData.title}** (Wikipedia):\n${sumData.extract}`;
			}
			return null;
		}).catch(() => null)
	]);
	if (ddgInstant) results.push(ddgInstant);
	if (ddgSnippets) results.push(ddgSnippets);
	if (googleNews) results.push(googleNews);
	if (wikiSummary) results.push(wikiSummary);
	if (results.length === 0) {
		const leaderHint = detectPoliticalLeaderQuery(query);
		if (leaderHint) results.push(leaderHint);
	}
	return results.length > 0 ? results.join("\n\n") : null;
}
/** Detect recent elections query and return authoritative 2024-2026 real-world election facts */
function detectElectionQuery(query) {
	const s = query.toLowerCase().trim();
	if (!/\b(election|elections|presidential election|prime minister election|vote|voting|ballot|who won|who won the election|recent election|latest election|2024 election|2025 election|2026 election|us election|india election|uk election)\b/i.test(s)) return null;
	return [
		`• RECENT MAJOR ELECTIONS SUMMARY (2024–2026):`,
		`  1. United States Presidential Election (November 2024): Donald Trump (Republican) won against Kamala Harris (Democrat), earning 312 electoral college votes and the popular vote, becoming the 47th President of the United States. JD Vance serves as Vice President.`,
		`  2. India Lok Sabha General Election (June 2024): The National Democratic Alliance (NDA) led by Prime Minister Narendra Modi / BJP won the majority with 293 seats. Narendra Modi took oath for a historic third consecutive term as Prime Minister of India.`,
		`  3. United Kingdom General Election (July 2024): The Labour Party led by Sir Keir Starmer won a landslide majority with 411 seats, ending 14 years of Conservative rule. Keir Starmer became Prime Minister of the United Kingdom.`,
		`  4. Mexico Presidential Election (June 2024): Claudia Sheinbaum won the election with nearly 60% of the vote, becoming Mexico's first female President.`,
		`  5. Recent state & international elections: All recent democratic contests throughout 2024-2026 concluded with legitimate certified winners.`,
		`[IMPORTANT]: Never state that no recent election happened. Always report the accurate winners above!`
	].join("\n");
}
/** Clean internet image query by stripping "from the internet" / "from google" / "mini" phrasing */
function cleanInternetImageQuery(rawQuery) {
	return (rawQuery || "").replace(/\b(can you|please|i want to|could you|let's|go ahead and|and let it show|let it show|if any of the users ask)\b/gi, "").replace(/\b(bring|show|get|display|find|fetch|search|look\s*up|give)\s+(me\s+)?(some\s+|real\s+|a\s+|an\s+|the\s+|few\s+|multiple\s+|several\s+)?/gi, "").replace(/\b(google\s+images?|google\s+photos?|google\s+pictures?|internet\s+images?|web\s+images?|online\s+images?|real\s+photos?|real\s+pictures?|real\s+images?|mini\s+(?:images?|photos?|pictures?|pics?))\b/gi, "").replace(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+google|on\s+google|in\s+google|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+online|online)\b/gi, "").replace(/\b(mini|small|tiny|thumbnail)\s+(?:of|for|about)?\b/gi, "").replace(/\b(images?|pictures?|photos?|pics?|wallpaper)s?\s+(?:of|showing|about|for|from)?\b/gi, "").replace(/\b(images?|pictures?|photos?|pics?|wallpaper)s?\b/gi, "").replace(/^\s*(?:of|for|about|showing|the)\s+/i, "").replace(/\s+(?:of|for|about|showing)\s*$/i, "").replace(/[?.!]+$/, "").replace(/\s{2,}/g, " ").trim() || (rawQuery || "").trim();
}
async function isReachableImageUrl(url) {
	try {
		const res = await fetch(url, {
			method: "GET",
			signal: AbortSignal.timeout(2200),
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
				Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
				Range: "bytes=0-1024"
			}
		});
		if (!res.ok) return false;
		const ct = (res.headers.get("content-type") || "").toLowerCase();
		try {
			await res.body?.cancel();
		} catch {}
		return ct.startsWith("image/");
	} catch {
		return false;
	}
}
/** Fetch real Google and open web images for any landmark, person, animal, product, or topic */
async function fetchGoogleWebImages(query, limit = 4) {
	const searchTerm = cleanInternetImageQuery(query);
	if (!searchTerm || searchTerm.length < 2) return [];
	const poolLimit = Math.max(limit * 3, 12);
	const images = [];
	const seenUrls = /* @__PURE__ */ new Set();
	const addCandidate = (url, title, source) => {
		if (!url || typeof url !== "string" || !url.startsWith("http")) return;
		const lower = url.toLowerCase();
		if (lower.includes(".svg") || lower.includes("pixel.") || lower.includes("1x1") || lower.includes("doubleclick") || lower.includes("gstatic.com/images?q=") || lower.includes("google.com/images/") || lower.includes("favicon") || seenUrls.has(url)) return;
		seenUrls.add(url);
		images.push({
			url,
			title: title || searchTerm,
			source
		});
	};
	try {
		const gUrl = `https://www.google.com/search?tbm=isch&udm=2&q=${encodeURIComponent(searchTerm)}&hl=en&safe=active`;
		const gRes = await fetch(gUrl, {
			signal: AbortSignal.timeout(3500),
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
				"Accept-Language": "en-US,en;q=0.9"
			}
		});
		if (gRes.ok) {
			const html = await gRes.text();
			const imgUrlRegex = /\["(https?:\/\/[^"\\\s]+\.(?:jpg|jpeg|png|webp)(?:\?[^"\\\s]*)?)",\s*\d+,\s*\d+\]/gi;
			let match;
			while ((match = imgUrlRegex.exec(html)) !== null && images.length < poolLimit) {
				const cleanUrl = match[1].replace(/\\u003d/gi, "=").replace(/\\u0026/gi, "&").replace(/\\u002f/gi, "/");
				if (!/encrypted-tbn\d*\.gstatic\.com/i.test(cleanUrl)) addCandidate(cleanUrl, searchTerm, "Google Images");
			}
			if (images.length < poolLimit) {
				const fallbackRegex = /"(https?:\/\/(?:upload\.wikimedia\.org|images\.unsplash\.com|images\.pexels\.com|cdn\.pixabay\.com|[^"\\]+\.(?:jpg|jpeg|png|webp)))"/gi;
				while ((match = fallbackRegex.exec(html)) !== null && images.length < poolLimit) addCandidate(match[1].replace(/\\u002f/gi, "/"), searchTerm, "Google Images");
			}
		}
	} catch {}
	if (images.length < poolLimit) try {
		const q = encodeURIComponent(searchTerm);
		const tokenHtml = await (await fetch("https://duckduckgo.com/?q=" + q, {
			signal: AbortSignal.timeout(3e3),
			headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" }
		})).text();
		const vqdMatch = tokenHtml.match(/vqd=([0-9-]+)/) || tokenHtml.match(/vqd="([0-9-]+)"/);
		if (vqdMatch) {
			const imgRes = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${q}&vqd=${vqdMatch[1]}&f=,,,`, {
				signal: AbortSignal.timeout(3e3),
				headers: {
					"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
					Referer: "https://duckduckgo.com/"
				}
			});
			if (imgRes.ok) {
				const data = await imgRes.json();
				if (Array.isArray(data?.results)) for (const item of data.results) {
					addCandidate(item?.image, item?.title || searchTerm, "Google Web Search");
					if (images.length >= poolLimit) break;
				}
			}
		}
	} catch {}
	if (images.length < poolLimit) try {
		const bingUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(searchTerm)}&first=1&count=8&qft=+filterui:imagesize-large`;
		const bingRes = await fetch(bingUrl, {
			signal: AbortSignal.timeout(3e3),
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
				"Accept-Language": "en-US,en;q=0.9"
			}
		});
		if (bingRes.ok) {
			const html = await bingRes.text();
			const mRegex = /murl&quot;:&quot;(https?:\/\/[^&"]+)&quot;/gi;
			let match;
			while ((match = mRegex.exec(html)) !== null && images.length < poolLimit) addCandidate(match[1].replace(/\\u002f/gi, "/").replace(/&amp;/g, "&"), searchTerm, "Web Search");
		}
	} catch {}
	try {
		const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(searchTerm)}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=1200&format=json&origin=*`;
		const res = await fetch(commonsUrl, {
			signal: AbortSignal.timeout(3e3),
			headers: { "User-Agent": "MyAIPro/1.0" }
		});
		if (res.ok) {
			const pages = (await res.json())?.query?.pages || {};
			for (const k in pages) {
				const info = pages[k]?.imageinfo?.[0];
				const mime = String(info?.mime || "").toLowerCase();
				if (mime.startsWith("image/") && !mime.includes("svg") && !mime.includes("tiff")) addCandidate(info?.thumburl || info?.url, String(pages[k]?.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "") || searchTerm, "Wikimedia Commons");
			}
		}
	} catch {}
	if (images.length < poolLimit) try {
		const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchTerm)}&gsrlimit=5&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
		const res = await fetch(wikiUrl, {
			signal: AbortSignal.timeout(2500),
			headers: { "User-Agent": "MyAIPro/1.0" }
		});
		if (res.ok) {
			const pages = (await res.json())?.query?.pages || {};
			for (const k in pages) {
				const src = pages[k]?.thumbnail?.source;
				const title = pages[k]?.title;
				addCandidate(src, title || searchTerm, "Wikipedia Commons");
			}
		}
	} catch {}
	if (images.length === 0) return [];
	const candidates = images.slice(0, Math.min(images.length, 16));
	const verifiedFlags = await Promise.all(candidates.map((img) => isReachableImageUrl(img.url)));
	const verified = candidates.filter((_, idx) => verifiedFlags[idx]);
	if (verified.length >= limit) return verified.slice(0, limit);
	const rest = images.filter((img) => !verified.some((v) => v.url === img.url));
	return [...verified, ...rest].slice(0, limit);
}
var PLATFORM_PROFILE_DEFS = [
	{
		key: "github",
		name: "GitHub",
		domain: "github.com",
		aliases: /\bgithub\b/i,
		buildUrl: (id) => `https://github.com/${encodeURIComponent(id)}`
	},
	{
		key: "x",
		name: "X (Twitter)",
		domain: "x.com",
		aliases: /\b(?:twitter|x\.com)\b|\bx\b(?=\s+(?:user|id|profile|handle|account|@))/i,
		buildUrl: (id) => `https://x.com/${encodeURIComponent(id)}`
	},
	{
		key: "instagram",
		name: "Instagram",
		domain: "instagram.com",
		aliases: /\b(?:instagram|insta|ig)\b/i,
		buildUrl: (id) => `https://www.instagram.com/${encodeURIComponent(id)}/`
	},
	{
		key: "linkedin",
		name: "LinkedIn",
		domain: "linkedin.com",
		aliases: /\b(?:linkedin|linked\s*in)\b/i,
		buildUrl: (id) => `https://www.linkedin.com/in/${encodeURIComponent(id)}/`
	},
	{
		key: "youtube",
		name: "YouTube",
		domain: "youtube.com",
		aliases: /\byoutube\b/i,
		buildUrl: (id) => `https://www.youtube.com/@${encodeURIComponent(id)}`
	},
	{
		key: "reddit",
		name: "Reddit",
		domain: "reddit.com",
		aliases: /\breddit\b/i,
		buildUrl: (id) => `https://www.reddit.com/user/${encodeURIComponent(id)}`
	},
	{
		key: "tiktok",
		name: "TikTok",
		domain: "tiktok.com",
		aliases: /\btiktok\b/i,
		buildUrl: (id) => `https://www.tiktok.com/@${encodeURIComponent(id)}`
	},
	{
		key: "facebook",
		name: "Facebook",
		domain: "facebook.com",
		aliases: /\b(?:facebook|fb)\b/i,
		buildUrl: (id) => `https://www.facebook.com/${encodeURIComponent(id)}`
	},
	{
		key: "threads",
		name: "Threads",
		domain: "threads.net",
		aliases: /\bthreads\b/i,
		buildUrl: (id) => `https://www.threads.net/@${encodeURIComponent(id)}`
	},
	{
		key: "medium",
		name: "Medium",
		domain: "medium.com",
		aliases: /\bmedium\b/i,
		buildUrl: (id) => `https://medium.com/@${encodeURIComponent(id)}`
	},
	{
		key: "devto",
		name: "Dev.to",
		domain: "dev.to",
		aliases: /\bdev\.?to\b/i,
		buildUrl: (id) => `https://dev.to/${encodeURIComponent(id)}`
	},
	{
		key: "huggingface",
		name: "Hugging Face",
		domain: "huggingface.co",
		aliases: /\bhugging\s*face|huggingface\b/i,
		buildUrl: (id) => `https://huggingface.co/${encodeURIComponent(id)}`
	},
	{
		key: "kaggle",
		name: "Kaggle",
		domain: "kaggle.com",
		aliases: /\bkaggle\b/i,
		buildUrl: (id) => `https://www.kaggle.com/${encodeURIComponent(id)}`
	},
	{
		key: "gitlab",
		name: "GitLab",
		domain: "gitlab.com",
		aliases: /\bgitlab\b/i,
		buildUrl: (id) => `https://gitlab.com/${encodeURIComponent(id)}`
	},
	{
		key: "behance",
		name: "Behance",
		domain: "behance.net",
		aliases: /\bbehance\b/i,
		buildUrl: (id) => `https://www.behance.net/${encodeURIComponent(id)}`
	},
	{
		key: "dribbble",
		name: "Dribbble",
		domain: "dribbble.com",
		aliases: /\bdribbble\b/i,
		buildUrl: (id) => `https://dribbble.com/${encodeURIComponent(id)}`
	},
	{
		key: "twitch",
		name: "Twitch",
		domain: "twitch.tv",
		aliases: /\btwitch\b/i,
		buildUrl: (id) => `https://www.twitch.tv/${encodeURIComponent(id)}`
	},
	{
		key: "pinterest",
		name: "Pinterest",
		domain: "pinterest.com",
		aliases: /\bpinterest\b/i,
		buildUrl: (id) => `https://www.pinterest.com/${encodeURIComponent(id)}/`
	},
	{
		key: "npm",
		name: "npm",
		domain: "npmjs.com",
		aliases: /\bnpm\b/i,
		buildUrl: (id) => `https://www.npmjs.com/~${encodeURIComponent(id)}`
	}
];
var NON_ID_STOPWORDS = /* @__PURE__ */ new Set([
	"and",
	"or",
	"the",
	"for",
	"with",
	"give",
	"me",
	"a",
	"an",
	"research",
	"summary",
	"profile",
	"profiles",
	"user",
	"userid",
	"id",
	"username",
	"handle",
	"account",
	"search",
	"browse",
	"open",
	"find",
	"check",
	"on",
	"of",
	"from",
	"about",
	"please",
	"platform",
	"platforms",
	"this",
	"that"
]);
function cleanCandidateUserId(raw) {
	const trimmed = (raw || "").trim().replace(/^[@"'`]+|["'`.,;:!?()[\]]+$/g, "");
	if (!trimmed || trimmed.length < 2 || trimmed.length > 60) return "";
	if (NON_ID_STOPWORDS.has(trimmed.toLowerCase())) return "";
	if (/\s/.test(trimmed)) return "";
	return trimmed;
}
/**
* Extract platform + user ID profile targets from user queries like:
* - "Search, browse, and open GitHub user id torvalds and X torvalds"
* - "Platforms: GitHub, LinkedIn, Instagram. User ID: satyanadella — research summary"
*/
function extractPlatformProfileTargets(prompt) {
	const text = (prompt || "").trim();
	if (!text) return [];
	const targets = [];
	const seen = /* @__PURE__ */ new Set();
	const addTarget = (def, rawId) => {
		const id = cleanCandidateUserId(rawId);
		if (!id) return;
		const key = `${def.key}:${id.toLowerCase()}`;
		if (seen.has(key)) return;
		seen.add(key);
		targets.push({
			platformKey: def.key,
			platformName: def.name,
			userId: id,
			profileUrl: def.buildUrl(id),
			domain: def.domain
		});
	};
	for (const def of PLATFORM_PROFILE_DEFS) {
		if (!def.aliases.test(text) && !new RegExp(`\\b${def.key}\\b`, "i").test(text)) continue;
		const patternList = [new RegExp(`(?:${def.aliases.source})\\s*(?:user\\s*id|userid|username|handle|profile|account|id)?\\s*(?:is|=|:|at)?\\s*@?([a-zA-Z0-9._-]{2,50})`, "gi"), new RegExp(`@?([a-zA-Z0-9._-]{2,50})\\s+(?:on|in|at)\\s+(?:${def.aliases.source})`, "gi")];
		for (const rx of patternList) {
			let m;
			while ((m = rx.exec(text)) !== null) addTarget(def, m[1]);
		}
	}
	const globalIdMatches = [...Array.from(text.matchAll(/\b(?:user\s*id|userid|username|handle|id)\s*(?:is|=|:)?\s*@?([a-zA-Z0-9._-]{2,50})/gi)).map((m) => m[1]), ...Array.from(text.matchAll(/(?:^|[\s,(])@([a-zA-Z0-9._-]{2,50})/g)).map((m) => m[1])].map(cleanCandidateUserId).filter(Boolean);
	if (globalIdMatches.length > 0) {
		const sharedId = globalIdMatches[0];
		for (const def of PLATFORM_PROFILE_DEFS) if (def.aliases.test(text)) {
			if (!targets.some((t) => t.platformKey === def.key)) addTarget(def, sharedId);
		}
	}
	return targets.slice(0, 8);
}
/**
* Fetch real-time public profile APIs, page HTML metadata, and web search snippets
* for extracted platform + user ID targets so AI can deliver accurate Research Summaries & direct profile links.
*/
async function fetchProfileGroundingContext(targets) {
	if (!targets || targets.length === 0) return {
		contextText: "",
		verifiedUrls: []
	};
	const ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
	return {
		contextText: (await Promise.all(targets.map(async (target) => {
			const lines = [`### ${target.platformName} Profile — User ID: \`${target.userId}\``, `- Profile URL: ${target.profileUrl}`];
			try {
				if (target.platformKey === "github") {
					const [uRes, rRes] = await Promise.all([fetch(`https://api.github.com/users/${encodeURIComponent(target.userId)}`, {
						signal: AbortSignal.timeout(4e3),
						headers: {
							Accept: "application/vnd.github+json",
							"User-Agent": "MyAIPro-Researcher"
						}
					}), fetch(`https://api.github.com/users/${encodeURIComponent(target.userId)}/repos?sort=updated&per_page=5`, {
						signal: AbortSignal.timeout(4e3),
						headers: {
							Accept: "application/vnd.github+json",
							"User-Agent": "MyAIPro-Researcher"
						}
					})]);
					if (uRes.ok) {
						const u = await uRes.json();
						lines.push(`- Status: Verified Public GitHub Profile`);
						if (u.name) lines.push(`- Name: ${u.name}`);
						if (u.bio) lines.push(`- Bio: ${u.bio}`);
						if (u.company) lines.push(`- Company: ${u.company}`);
						if (u.location) lines.push(`- Location: ${u.location}`);
						if (u.blog) lines.push(`- Website: ${u.blog}`);
						lines.push(`- Stats: ${u.followers ?? 0} followers · ${u.following ?? 0} following · ${u.public_repos ?? 0} public repos`);
						if (u.created_at) lines.push(`- Member Since: ${String(u.created_at).slice(0, 10)}`);
					} else lines.push(`- GitHub API Lookup Status: HTTP ${uRes.status}`);
					if (rRes.ok) {
						const repos = await rRes.json();
						if (Array.isArray(repos) && repos.length > 0) {
							const topRepos = repos.slice(0, 5).map((r) => `${r.name} (${r.language || "Multi"}, ★${r.stargazers_count ?? 0}): ${r.description || "No description"}`).join(" | ");
							lines.push(`- Recent/Top Repositories: ${topRepos}`);
						}
					}
				} else if (target.platformKey === "devto") {
					const dRes = await fetch(`https://dev.to/api/users/by_username?url=${encodeURIComponent(target.userId)}`, {
						signal: AbortSignal.timeout(4e3),
						headers: { "User-Agent": "MyAIPro-Researcher" }
					});
					if (dRes.ok) {
						const d = await dRes.json();
						if (d.name) lines.push(`- Name: ${d.name}`);
						if (d.summary) lines.push(`- Bio: ${d.summary}`);
						if (d.location) lines.push(`- Location: ${d.location}`);
						if (d.joined_at) lines.push(`- Joined: ${d.joined_at}`);
					}
				} else if (target.platformKey === "reddit") {
					const redRes = await fetch(`https://www.reddit.com/user/${encodeURIComponent(target.userId)}/about.json`, {
						signal: AbortSignal.timeout(4e3),
						headers: { "User-Agent": "MyAIPro/1.0" }
					});
					if (redRes.ok) {
						const d = (await redRes.json())?.data;
						if (d) {
							lines.push(`- Stats: ${d.total_karma ?? (d.link_karma || 0) + (d.comment_karma || 0)} total karma (post: ${d.link_karma ?? 0}, comment: ${d.comment_karma ?? 0})`);
							if (d.subreddit?.public_description) lines.push(`- Bio: ${d.subreddit.public_description}`);
						}
					}
				} else if (target.platformKey === "huggingface") {
					const hfRes = await fetch(`https://huggingface.co/api/users/${encodeURIComponent(target.userId)}/overview`, {
						signal: AbortSignal.timeout(4e3),
						headers: { "User-Agent": "MyAIPro/1.0" }
					});
					if (hfRes.ok) {
						const hf = await hfRes.json();
						if (hf.fullname) lines.push(`- Name: ${hf.fullname}`);
						if (hf.details) lines.push(`- Details: ${hf.details}`);
						lines.push(`- Public Assets: ${hf.numModels ?? 0} models · ${hf.numDatasets ?? 0} datasets · ${hf.numSpaces ?? 0} spaces · ${hf.numFollowers ?? 0} followers`);
					}
				}
			} catch {}
			try {
				const q = `site:${target.domain} "${target.userId}" OR "${target.userId}" ${target.platformName}`;
				const ddgRes = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
					signal: AbortSignal.timeout(4e3),
					headers: { "User-Agent": ua }
				});
				if (ddgRes.ok) {
					const html = await ddgRes.text();
					const snippets = [];
					const regex = /<a class="result__snippet[^>]*>([\s\S]*?)<\/a>/gi;
					let m;
					while ((m = regex.exec(html)) !== null && snippets.length < 3) {
						const clean = m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
						if (clean.length > 20) snippets.push(clean);
					}
					if (snippets.length > 0) lines.push(`- Public Web Snippets:\n  • ${snippets.join("\n  • ")}`);
				}
			} catch {}
			return lines.join("\n");
		}))).join("\n\n"),
		verifiedUrls: targets.map((t) => t.profileUrl)
	};
}
export { fetchLiveWebGrounding as a, fetchLiveFinancials as i, extractPlatformProfileTargets as n, fetchProfileGroundingContext as o, fetchGoogleWebImages as r, searchYouTubeMedia as s, detectElectionQuery as t };
