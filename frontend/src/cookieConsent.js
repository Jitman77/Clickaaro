import 'vanilla-cookieconsent/dist/cookieconsent.css';
import * as CookieConsent from 'vanilla-cookieconsent/dist/cookieconsent.esm.js';

let gaLoaded = false;

function loadGoogleAnalytics() {
  if (gaLoaded) return;

  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!gaId || gaId === '' || gaId.indexOf('undefined') === 0 || gaId.indexOf('%') === 0 || gaId.startsWith('G-XXXX')) {
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', gaId, { send_page_view: true });

  gaLoaded = true;
}

export function initCookieConsent() {
  CookieConsent.run({
    guiOptions: {
      consentModal: {
        layout: 'bar',
        position: 'bottom',
      },
      preferencesModal: {
        layout: 'box',
      },
    },
    categories: {
      necessary: {
        enabled: true,
        readOnly: true,
      },
      analytics: {
        autoClear: {
          cookies: [
            { name: /^_ga/ },
            { name: '_gid' },
            { name: '_gat' },
          ],
        },
        services: {
          ga: {
            label: 'Google Analytics',
            onAccept: loadGoogleAnalytics,
          },
        },
      },
    },
    onConsent: () => {
      if (CookieConsent.acceptedCategory('analytics')) {
        loadGoogleAnalytics();
      }
    },
    onChange: ({ changedCategories }) => {
      if (changedCategories.includes('analytics') && CookieConsent.acceptedCategory('analytics')) {
        loadGoogleAnalytics();
      }
    },
    language: {
      default: 'en',
      translations: {
        en: {
          consentModal: {
            title: 'We use cookies',
            description:
              'We use cookies to improve your experience and analyze site traffic. You can accept all cookies or manage your preferences.',
            acceptAllBtn: 'Accept all',
            acceptNecessaryBtn: 'Reject all',
            showPreferencesBtn: 'Manage preferences',
          },
          preferencesModal: {
            title: 'Cookie preferences',
            acceptAllBtn: 'Accept all',
            acceptNecessaryBtn: 'Reject all',
            savePreferencesBtn: 'Save preferences',
            closeIconLabel: 'Close',
            sections: [
              {
                title: 'Cookie usage',
                description: 'We use cookies to ensure basic functionality and to analyze traffic.',
              },
              {
                title: 'Strictly necessary cookies',
                description: 'Required for the site to function. These cannot be disabled.',
                linkedCategory: 'necessary',
              },
              {
                title: 'Analytics cookies',
                description: 'Help us understand how visitors use the site via Google Analytics.',
                linkedCategory: 'analytics',
              },
            ],
          },
        },
      },
    },
  });
}
