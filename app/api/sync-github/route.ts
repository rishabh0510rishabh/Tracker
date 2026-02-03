import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic'; // Prevent Route Caching
export const revalidate = 0;

export async function GET(request: Request) {
    console.log('[API] Starting GitHub Sync (Search API Mode)...');
    const supabase = await createClient();

    // 1. Verify Authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        console.warn('[API] Auth Failed or No User');
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    // 2. Fetch from GitHub
    const githubToken = process.env.GITHUB_ACCESS_TOKEN;
    if (!githubToken) {
        console.error('[API] Missing GITHUB_ACCESS_TOKEN');
        return NextResponse.json({ error: 'GitHub Token not configured' }, { status: 500 });
    }

    // Debug: Log token prefix
    console.log(`[API] Token loaded: ${githubToken.substring(0, 4)}...`);

    try {
        const headers = {
            'Authorization': `token ${githubToken.trim()}`,
            'Accept': 'application/vnd.github.v3+json',
            'Cache-Control': 'no-cache, no-store'
        };

        // A. Identify Token Owner
        console.log('[API] Fetching GitHub User...');
        const userRes = await fetch('https://api.github.com/user', {
            headers,
            cache: 'no-store'
        });

        let githubUser = 'unknown';
        if (userRes.ok) {
            const userData = await userRes.json();
            githubUser = userData.login;
            console.log(`[API] GitHub User Identified: ${githubUser}`);
        } else {
            console.error(`[API] User Fetch Failed: ${userRes.status} ${userRes.statusText}`);
            if (userRes.status === 401) {
                return NextResponse.json({ error: 'Invalid GitHub Token' }, { status: 401 });
            }
            // Fallback for search if user fetch fails but token is valid (rare)
            // We can't search without a username efficiently, so retrieval stops.
            return NextResponse.json({ error: 'Could not identify GitHub User' }, { status: 500 });
        }

        // B. Fetch Issues using Search API (Mirrors User's Web View)
        // Query: is:issue is:open assignee:<username>
        // We also sort by updated to see latest active items
        console.log(`[API] Searching issues for ${githubUser} via Search API...`);
        const searchUrl = `https://api.github.com/search/issues?q=is:issue+is:open+assignee:${githubUser}&sort=updated&per_page=100`;

        const issuesRes = await fetch(searchUrl, {
            headers,
            cache: 'no-store'
        });

        if (!issuesRes.ok) {
            const errorText = await issuesRes.text();
            console.error(`[API] Search Failed: ${errorText}`);
            throw new Error(`GitHub Search API Error: ${issuesRes.statusText}`);
        }

        const searchData = await issuesRes.json();
        const issuesList = searchData.items || [];

        console.log(`[GitHub Sync] Search found ${issuesList.length} items`);

        // Transform data
        const syncData = issuesList.map((item: any) => ({
            user_id: userId,
            issue_id: item.id.toString(),
            pr_id: item.pull_request ? item.id.toString() : null,
            title: item.title,
            repo_name: item.repository_url
                ? item.repository_url.replace('https://api.github.com/repos/', '')
                : 'unknown',
            status: item.state,
            type: item.pull_request ? 'pr' : 'issue',
            url: item.html_url,
            last_synced: new Date().toISOString()
        }));

        // 3. Update Database (Upsert)
        const { error: deleteError } = await supabase
            .from('github_sync')
            .delete()
            .eq('user_id', userId);

        if (deleteError) throw deleteError;

        if (syncData.length > 0) {
            const { error: insertError } = await supabase
                .from('github_sync')
                .insert(syncData);

            if (insertError) throw insertError;
        }

        return NextResponse.json({
            success: true,
            count: syncData.length,
            github_user: githubUser,
            debug_source: 'search_api'
        });

    } catch (error: any) {
        console.error('[GitHub Sync Error]', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
