const m3uUrl = 'https://iptv-org.github.io/iptv/index.m3u';
const proxy = 'https://corsproxy.io/?url='; // Fixes browser streaming blocks
const video = document.getElementById('videoPlayer');
const hls = new Hls();

async function init() {
    try {
        const response = await fetch(proxy + encodeURIComponent(m3uUrl));
        const data = await response.text();
        const channels = parseM3U(data);
        
        // Filter for Tamil and Indian channels only
        const tamil = channels.filter(c => c.name.toLowerCase().includes('tamil'));
        const india = channels.filter(c => c.group.toLowerCase().includes('india') && !c.name.toLowerCase().includes('tamil'));

        displayChannels(tamil, 'tamil-list');
        displayChannels(india, 'india-list');
        setupSearch(channels);
    } catch (e) { console.error("Error loading channels", e); }
}

function parseM3U(data) {
    const lines = data.split('\n');
    const channels = [];
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('#EXTINF')) {
            const name = lines[i].split(',')[1].trim();
            const url = lines[i + 1].trim();
            const group = lines[i].includes('group-title="') ? lines[i].split('group-title="')[1].split('"')[0] : '';
            channels.push({ name, url, group });
        }
    }
    return channels;
}

function displayChannels(list, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = list.length ? list.map(ch => `
        <div class="channel-card" onclick="playStream('${ch.url}', '${ch.name}')">
            <p>${ch.name}</p>
        </div>
    `).join('') : "No channels found.";
}

function playStream(url, name) {
    document.getElementById('nowPlaying').innerText = "📡 Playing: " + name;
    const proxiedUrl = proxy + encodeURIComponent(url);
    if (Hls.isSupported()) {
        hls.loadSource(proxiedUrl);
        hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = proxiedUrl;
    }
}

function setupSearch(all) {
    document.getElementById('searchBar').addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = all.filter(c => c.name.toLowerCase().includes(query));
        displayChannels(filtered.slice(0, 20), 'india-list'); // Show top 20 results
    });
}

if ('serviceWorker' in navigator) { navigator.serviceWorker.register('./sw.js'); }
init();