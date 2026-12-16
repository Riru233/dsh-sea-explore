window.__ModuleLoader__.load({
  id: '@dsh-local/view-43e4c0f7-5337-4b52-9ef5-5bdceffd1507',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PACKAGE = '@dsh-local/view-43e4c0f7-5337-4b52-9ef5-5bdceffd1507';
    const PANEL_ID = PACKAGE + ':web-chat';
    const NS = PACKAGE + ':locale';
    const WEB_CHAT_URL = 'https://chat.deepseek.com/';

    const en = {
      nav: 'Web chat',
      title: 'DeepSeek web chat',
      back: 'Back to conversation'
    };
    const zh = {
      nav: '网页对话',
      title: 'DeepSeek 网页对话',
      back: '返回对话'
    };

    /** Sidebar glyph: a chat bubble with three dots, themed by currentColor. */
    function PanelIcon({ size }) {
      const edge = typeof size === 'number' && size > 0 ? size : 18;
      return h('svg', {
        viewBox: '0 0 24 24',
        width: edge,
        height: edge,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        style: { display: 'block' }
      },
        h('path', { d: 'M20 11.5a7.8 7.8 0 0 1-7.8 7.8 9 9 0 0 1-3.3-.6L4 20l1.4-4.6A7.8 7.8 0 1 1 20 11.5Z' }),
        h('circle', { cx: 9, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 12, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 15, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' })
      );
    }

    /** Reserve a guest webview through DSH's desktop browser bridge. */
    function browserBridge() {
      const desktop = typeof window !== 'undefined' ? window.dshDesktop : undefined;
      return desktop && desktop.browser ? desktop.browser : undefined;
    }

    /** Global main-area page: a web view of the DeepSeek web chat. */
    function WebChatPage({ t, back }) {
      const hostRef = React.useRef(null);

      React.useEffect(() => {
        const host = hostRef.current;
        const bridge = browserBridge();
        if (!host || !bridge || typeof bridge.acquire !== 'function') return undefined;

        let disposed = false;
        let reservation;
        let webview;
        let onReady;

        bridge.acquire('dsh-web-chat-page').then((result) => {
          if (!result || !result.lease || !result.partition) return;
          if (disposed) {
            try { bridge.release(result.lease); } catch (e) {}
            return;
          }
          reservation = result;

          // DSH's main process only attaches webviews whose src is
          // "about:blank#<lease>" with a matching partition. A direct
          // src=https://chat.deepseek.com is rejected and stays about:blank.
          webview = document.createElement('webview');
          webview.setAttribute('name', reservation.lease);
          webview.setAttribute('partition', reservation.partition);
          webview.setAttribute('allowpopups', '');
          webview.setAttribute('src', 'about:blank#' + reservation.lease);
          webview.setAttribute('aria-label', t('title'));
          Object.assign(webview.style, {
            flex: '1 1 auto', width: '100%', minWidth: 0,
            height: '100%', minHeight: 0, border: '0', display: 'block',
            background: 'var(--dsw-alias-bg-layer-1)'
          });

          onReady = () => {
            if (disposed || !webview || typeof webview.loadURL !== 'function') return;
            webview.removeEventListener('dom-ready', onReady);
            webview.loadURL(WEB_CHAT_URL).catch(() => {});
          };
          webview.addEventListener('dom-ready', onReady);
          host.appendChild(webview);
        }).catch(() => {});

        return () => {
          disposed = true;
          if (webview) {
            if (onReady) webview.removeEventListener('dom-ready', onReady);
            webview.remove();
            webview = undefined;
          }
          if (reservation && typeof bridge.release === 'function') {
            try { bridge.release(reservation.lease); } catch (e) {}
          }
        };
      }, [t]);

      return h('div', {
        style: {
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          minHeight: 0,
          background: 'var(--dsw-alias-bg-base)',
          color: 'var(--dsw-alias-label-primary)'
        }
      },
        h('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flex: '0 0 auto',
            minHeight: 44,
            padding: '0 14px',
            borderBottom: '1px solid var(--dsw-alias-border-l1)',
            background: 'var(--dsw-alias-bg-layer-1)',
            fontSize: 13,
            fontWeight: 600
          }
        },
          h('button', {
            type: 'button',
            onClick: back,
            title: t('back'),
            'aria-label': t('back'),
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 26,
              height: 26,
              padding: 0,
              border: '1px solid var(--dsw-alias-border-l1)',
              borderRadius: 6,
              background: 'transparent',
              color: 'var(--dsw-alias-label-primary)',
              cursor: 'pointer',
              fontSize: 17,
              lineHeight: 1
            }
          }, '\u2039'),
          h('span', null, t('title'))
        ),
        h('div', {
          ref: hostRef,
          style: {
            flex: '1 1 auto',
            width: '100%',
            minHeight: 0,
            display: 'flex',
            background: 'var(--dsw-alias-bg-layer-1)'
          }
        })
      );
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'web-chat: copy');

      const t = ctx.locale.bind(NS);
      const back = () => {
        const layout = ctx.get('layout');
        if (layout && typeof layout.selectPanel === 'function') layout.selectPanel(null);
      };

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        inject: () => ({ t, back })
      }, WebChatPage));

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 70,
        label: () => t('nav')
      }, PanelIcon));
    }

    return { inject: ['slots', 'locale'], apply };
  }
});
