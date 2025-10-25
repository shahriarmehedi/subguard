import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const handler = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state'); // user ID
  const error = url.searchParams.get('error');

  // Create a simple HTML page that posts messages to the parent window
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Gmail Integration</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .container {
          text-align: center;
          padding: 2rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 1rem;
          backdrop-filter: blur(10px);
        }
        .spinner {
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top: 3px solid white;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="spinner"></div>
        <h2>${error ? 'Authentication Failed' : 'Completing Gmail Integration...'}</h2>
        <p>${error ? 'There was an error connecting your Gmail account.' : 'Please wait while we complete the setup.'}</p>
      </div>
      
      <script>
        if (window.opener) {
          if ('${error}') {
            window.opener.postMessage({
              type: 'GMAIL_AUTH_ERROR',
              error: '${error}'
            }, '*');
          } else if ('${code}') {
            // Exchange the code for tokens via the backend
            fetch('/functions/v1/gmail-auth', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + localStorage.getItem('sb-${Deno.env.get('SUPABASE_PROJECT_ID') || 'project'}-auth-token')
              },
              body: JSON.stringify({
                action: 'callback',
                code: '${code}'
              })
            })
            .then(response => response.json())
            .then(data => {
              if (data.success) {
                window.opener.postMessage({
                  type: 'GMAIL_AUTH_SUCCESS',
                  data: data
                }, '*');
              } else {
                window.opener.postMessage({
                  type: 'GMAIL_AUTH_ERROR',
                  error: data.error || 'Failed to complete authentication'
                }, '*');
              }
            })
            .catch(error => {
              window.opener.postMessage({
                type: 'GMAIL_AUTH_ERROR',
                error: 'Network error during authentication'
              }, '*');
            });
          } else {
            window.opener.postMessage({
              type: 'GMAIL_AUTH_ERROR',
              error: 'No authorization code received'
            }, '*');
          }
        }
        
        // Close the popup after a delay
        setTimeout(() => {
          window.close();
        }, 3000);
      </script>
    </body>
    </html>
  `;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html' },
  });
};

serve(handler);