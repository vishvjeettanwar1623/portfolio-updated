const fs = require('fs');
const path = require('path');

function getGitHubUsername() {
  try {
    const siteConfig = fs.readFileSync(
      path.join(__dirname, '..', 'src', 'config', 'site.ts'),
      'utf8'
    );
    const match = siteConfig.match(
      /github:\s*\{[\s\S]*?username:\s*["']([^"']+)["']/
    );
    if (match && match[1]) return match[1];
  } catch {}
  return 'vishvjeettanwar1623';
}

async function fetchGitHubStats() {
  const username = getGitHubUsername();
  const url = `https://github-contributions-api.jogruber.de/v4/${username}?y=last`;

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${url}`);
    }

    const payload = await response.json();
    const contribs = payload?.contributions;
    if (!Array.isArray(contribs) || contribs.length === 0) {
      throw new Error('Unexpected payload: contributions array is empty.');
    }

    const sliced = contribs.slice(-365);
    const totalCommits =
      typeof payload?.total?.lastYear === 'number'
        ? payload.total.lastYear
        : sliced.reduce((sum, d) => sum + (d.count || 0), 0);

    let streak = 0;
    for (let i = contribs.length - 1; i >= 0; i--) {
      if ((contribs[i]?.count || 0) > 0) streak++;
      else if (i < contribs.length - 1) break;
    }

    const formattedData = {
      totalCommits,
      streak,
      contributions: sliced,
    };

    const dir = path.join(process.cwd(), 'public', 'data');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(
      path.join(dir, 'github.json'),
      JSON.stringify(formattedData)
    );

    console.log(
      `Successfully fetched and saved GitHub stats: ${totalCommits} commits, ${streak}d streak.`
    );
  } catch (error) {
    console.error('Error fetching GitHub stats:', error);
    process.exit(1);
  }
}

fetchGitHubStats();
