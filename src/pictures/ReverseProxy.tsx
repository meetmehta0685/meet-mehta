const LOG = [['req-40', '/orders', 200], ['req-41', '/orders/7', 200], ['req-42', '/login', 200], ['req-43', '/orders', 200]] as const;

/* The ID is in the same column at the client, in the log and at the server, so it reads as one line down the picture. */
export function ReverseProxy() {
  return (
    <span className="rp">
      <i className="rp__band" />
      <span className="rp__row rp__row--end"><small>Client</small><span>X-Request-ID:</span><b>req-42</b><span /></span>
      <span className="rp__log">
        <small>Log</small>
        {LOG.map(([id, path, status]) => <span key={id} className="rp__row" data-this={id === 'req-42' || undefined}><span>"msg":"request completed","request_id":"</span><b>{id}</b><span>","method":"GET","path":"{path}","status":{status}</span></span>)}
      </span>
      <span className="rp__row rp__row--end"><small>Server</small><span>X-Request-ID:</span><b>req-42</b><span /></span>
    </span>
  );
}
