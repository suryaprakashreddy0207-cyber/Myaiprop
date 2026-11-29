// node_modules/.nitro/vite/services/ssr/assets/live-search-DxIyv3fK.js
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
/** Clean internet image query by stripping "from the internet" / "from google" phrasing */
function cleanInternetImageQuery(rawQuery) {
	return (rawQuery || "").replace(/\b(can you|please|i want to|could you|let's|go ahead and|and let it show|let it show|if any of the users ask)\b/gi, "").replace(/\b(bring|show|get|display|find|fetch|search|look\s*up)\s+(me\s+)?(some\s+|real\s+|a\s+|an\s+|the\s+)?/gi, "").replace(/\b(google\s+images?|google\s+photos?|google\s+pictures?|internet\s+images?|web\s+images?|online\s+images?|real\s+photos?|real\s+pictures?|real\s+images?)\b/gi, "").replace(/\b(from\s+the\s+internet|on\s+the\s+internet|in\s+the\s+internet|off\s+the\s+internet|via\s+the\s+internet|from\s+internet|on\s+internet|from\s+google|on\s+google|in\s+google|from\s+the\s+web|on\s+the\s+web|from\s+web|from\s+online|online)\b/gi, "").replace(/\b(images?|pictures?|photos?|pics?|wallpaper)s?\s+(?:of|showing|about|for|from)?\b/gi, "").replace(/\b(images?|pictures?|photos?|pics?|wallpaper)s?\b/gi, "").replace(/^\s*(?:of|for|about|showing|the)\s+/i, "").replace(/\s+(?:of|for|about|showing)\s*$/i, "").replace(/[?.!]+$/, "").replace(/\s{2,}/g, " ").trim() || (rawQuery || "").trim();
}
/** Fetch real Google and open web images for any landmark, person, animal, product, or topic */
async function fetchGoogleWebImages(query, limit = 4) {
	const searchTerm = cleanInternetImageQuery(query);
	if (!searchTerm || searchTerm.length < 2) return [];
	const images = [];
	const seenUrls = /* @__PURE__ */ new Set();
	const addCandidate = (url, title, source) => {
		if (!url || typeof url !== "string" || !url.startsWith("http")) return;
		const lower = url.toLowerCase();
		if (lower.includes(".svg") || lower.includes("pixel.") || lower.includes("1x1") || lower.includes("doubleclick") || seenUrls.has(url)) return;
		seenUrls.add(url);
		images.push({
			url,
			title: title || searchTerm,
			source
		});
	};
	try {
		const q = encodeURIComponent(searchTerm);
		const tokenHtml = await (await fetch("https://duckduckgo.com/?q=" + q, {
			signal: AbortSignal.timeout(3500),
			headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" }
		})).text();
		const vqdMatch = tokenHtml.match(/vqd=([0-9-]+)/) || tokenHtml.match(/vqd="([0-9-]+)"/);
		if (vqdMatch) {
			const imgRes = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${q}&vqd=${vqdMatch[1]}&f=,,,`, {
				signal: AbortSignal.timeout(3500),
				headers: {
					"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
					Referer: "https://duckduckgo.com/"
				}
			});
			if (imgRes.ok) {
				const data = await imgRes.json();
				if (Array.isArray(data?.results)) for (const item of data.results) {
					addCandidate(item?.image, item?.title || searchTerm, "DuckDuckGo Web");
					if (images.length >= limit) break;
				}
			}
		}
	} catch {}
	if (images.length < limit) try {
		const bingUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(searchTerm)}&first=1&count=8&qft=+filterui:imagesize-large`;
		const bingRes = await fetch(bingUrl, {
			signal: AbortSignal.timeout(3500),
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
				"Accept-Language": "en-US,en;q=0.9"
			}
		});
		if (bingRes.ok) {
			const html = await bingRes.text();
			const mRegex = /murl&quot;:&quot;(https?:\/\/[^&"]+)&quot;/gi;
			let match;
			while ((match = mRegex.exec(html)) !== null && images.length < limit) addCandidate(match[1].replace(/\\u002f/gi, "/").replace(/&amp;/g, "&"), searchTerm, "Web Search");
		}
	} catch {}
	if (images.length < limit) try {
		const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(searchTerm)}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=1200&format=json&origin=*`;
		const res = await fetch(commonsUrl, {
			signal: AbortSignal.timeout(3500),
			headers: { "User-Agent": "MyAIPro/1.0" }
		});
		if (res.ok) {
			const pages = (await res.json())?.query?.pages || {};
			for (const k in pages) {
				const info = pages[k]?.imageinfo?.[0];
				const mime = String(info?.mime || "").toLowerCase();
				if (mime.startsWith("image/") && !mime.includes("svg") && !mime.includes("tiff")) {
					addCandidate(info?.thumburl || info?.url, String(pages[k]?.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "") || searchTerm, "Wikimedia Commons");
					if (images.length >= limit) break;
				}
			}
		}
	} catch {}
	if (images.length < limit) try {
		const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchTerm)}&gsrlimit=5&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
		const res = await fetch(wikiUrl, {
			signal: AbortSignal.timeout(3e3),
			headers: { "User-Agent": "MyAIPro/1.0" }
		});
		if (res.ok) {
			const pages = (await res.json())?.query?.pages || {};
			for (const k in pages) {
				const src = pages[k]?.thumbnail?.source;
				const title = pages[k]?.title;
				addCandidate(src, title || searchTerm, "Wikipedia Commons");
				if (images.length >= limit) break;
			}
		}
	} catch {}
	return images.slice(0, limit);
}
export { searchYouTubeMedia as a, fetchLiveWebGrounding as i, fetchGoogleWebImages as n, fetchLiveFinancials as r, detectElectionQuery as t };
