import * as Sentry from "@sentry/react";
import posthog from 'posthog-js';

// Initialize Sentry for error monitoring
export const initSentry = () => {
  if (import.meta.env.PROD) {
    Sentry.init({
      dsn: "https://e654c4437f80aadbca1c68166f86bcb6@o4510126165196800.ingest.us.sentry.io/4510126205829120",
      environment: import.meta.env.MODE,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({
          maskAllText: false,
          blockAllMedia: false,
        }),
      ],
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0.1,  
      replaysOnErrorSampleRate: 1.0,
      beforeSend(event, hint) {
        // Filter out known non-critical errors
        if (event.exception) {
          const error = hint.originalException;
          if (error && typeof error === 'object' && 'message' in error) {
            const message = (error as Error).message;
            // Skip ResizeObserver errors and other browser quirks
            if (message.includes('ResizeObserver') || 
                message.includes('Non-Error promise rejection')) {
              return null;
            }
          }
        }
        return event;
      },
      ignoreErrors: [
        'ResizeObserver loop limit exceeded',
        'Non-Error promise rejection captured',
        'Loading chunk',
        'Loading CSS chunk',
      ],
    });
  }
};

// Initialize PostHog for analytics
export const initPostHog = () => {
  if (import.meta.env.PROD) {
    console.log('🔵 Initializing PostHog in production mode...');
    console.log('🔵 Environment check:', { 
      PROD: import.meta.env.PROD, 
      MODE: import.meta.env.MODE,
      isDev: import.meta.env.DEV 
    });
    
    posthog.init('phc_x4QnZXuoY3wfQWyT2P0suG3VzU9uGQv3Mb3nfBPv218', {
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: true, // Enable automatic pageview capture for immediate events
      disable_session_recording: false,
      disable_surveys: true,
      cross_subdomain_cookie: false,
      persistence: 'localStorage',
      autocapture: {
        css_selector_allowlist: [
          '[data-analytics]',
          '.analytics-track'
        ]
      },
      sanitize_properties: (properties, event) => {
        // Remove sensitive data from events
        if (properties && typeof properties === 'object') {
          const sanitized = { ...properties };
          delete sanitized.email;
          delete sanitized.password;
          delete sanitized.token;
          return sanitized;
        }
        return properties;
      },
      loaded: (posthog) => {
        console.log('✅ PostHog loaded successfully!');
        console.log('🔵 PostHog instance:', posthog);
        console.log('🔵 API host:', posthog.config?.api_host);
        
        // Send a test event to verify connection
        posthog.capture('app_initialized', {
          timestamp: new Date().toISOString(),
          environment: 'production',
          source: 'vercel',
          test: true
        });
        console.log('✅ Test event "app_initialized" sent to PostHog');
      }
    });
    
    console.log('🔵 PostHog init called, waiting for loaded callback...');
  } else {
    console.log('⚪ PostHog not initialized - not in production mode');
  }
};

// Session tracking for better debugging
const getSessionId = (): string => {
  if (typeof window === 'undefined') return 'server';
  let sessionId = sessionStorage.getItem('debug_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('debug_session_id', sessionId);
  }
  return sessionId;
};

// Structured logging utility
interface LogData {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  userId?: string;
  metadata?: Record<string, any>;
  timestamp: string;
  sessionId?: string;
  environment?: string;
}

class Logger {
  private log(data: LogData) {
    const logEntry = {
      ...data,
      timestamp: new Date().toISOString(),
      sessionId: getSessionId(),
      environment: import.meta.env.PROD ? 'production' : 'development',
      url: typeof window !== 'undefined' ? window.location.href : 'N/A'
    };

    // Enhanced console logging with color coding in development
    if (import.meta.env.DEV) {
      const styles = {
        info: 'color: #2196F3',
        warn: 'color: #FF9800',
        error: 'color: #F44336; font-weight: bold',
        debug: 'color: #9E9E9E'
      };
      console.log(
        `%c[${data.level.toUpperCase()}] ${data.message}`,
        styles[data.level],
        data.metadata || {}
      );
    }

    switch (data.level) {
      case 'error':
        if (!import.meta.env.DEV) {
          console.error(JSON.stringify(logEntry));
        }
        if (import.meta.env.PROD) {
          Sentry.captureException(new Error(data.message), {
            extra: { ...data.metadata, sessionId: getSessionId() },
            user: data.userId ? { id: data.userId } : undefined,
          });
        }
        break;
      case 'warn':
        if (!import.meta.env.DEV) {
          console.warn(JSON.stringify(logEntry));
        }
        if (import.meta.env.PROD) {
          Sentry.captureMessage(data.message, {
            level: 'warning',
            extra: { ...data.metadata, sessionId: getSessionId() }
          });
        }
        break;
      case 'info':
        if (!import.meta.env.DEV) {
          console.info(JSON.stringify(logEntry));
        }
        break;
      case 'debug':
        if (import.meta.env.DEV) {
          // Already handled above with color coding
        }
        break;
    }
  }

  info(message: string, metadata?: Record<string, any>, userId?: string) {
    this.log({ level: 'info', message, metadata, userId, timestamp: new Date().toISOString() });
  }

  warn(message: string, metadata?: Record<string, any>, userId?: string) {
    this.log({ level: 'warn', message, metadata, userId, timestamp: new Date().toISOString() });
  }

  error(message: string, error?: Error | any, userId?: string) {
    const metadata = error instanceof Error 
      ? { 
          name: error.name,
          message: error.message, 
          stack: error.stack,
          ...(error as any).cause && { cause: (error as any).cause }
        }
      : { error: String(error) };
    
    this.log({ level: 'error', message, metadata, userId, timestamp: new Date().toISOString() });
  }

  debug(message: string, metadata?: Record<string, any>, userId?: string) {
    this.log({ level: 'debug', message, metadata, userId, timestamp: new Date().toISOString() });
  }
}

export const logger = new Logger();

// Analytics tracking utilities with enhanced production safety
export const analytics = {
  track: (event: string, properties?: Record<string, any>) => {
    try {
      if (import.meta.env.PROD && typeof posthog !== 'undefined') {
        posthog.capture(event, {
          ...properties,
          sessionId: getSessionId(),
          timestamp: new Date().toISOString()
        });
      }
      logger.debug(`Analytics event: ${event}`, properties);
    } catch (error) {
      logger.error('Analytics tracking failed', error);
    }
  },

  identify: (userId: string, traits?: Record<string, any>) => {
    try {
      if (import.meta.env.PROD && typeof posthog !== 'undefined') {
        posthog.identify(userId, {
          ...traits,
          environment: 'production',
          lastSeen: new Date().toISOString()
        });
      }
      logger.debug('User identified', { userId, traits });
    } catch (error) {
      logger.error('User identification failed', error);
    }
  },

  pageview: (path: string) => {
    try {
      if (import.meta.env.PROD && typeof posthog !== 'undefined') {
        posthog.capture('$pageview', { 
          $current_url: path,
          sessionId: getSessionId(),
          timestamp: new Date().toISOString()
        });
      }
      logger.debug('Page view', { path });
    } catch (error) {
      logger.error('Pageview tracking failed', error);
    }
  },

  // Track performance metrics for production monitoring
  trackPerformance: (metricName: string, value: number, metadata?: Record<string, any>) => {
    try {
      if (import.meta.env.PROD && typeof posthog !== 'undefined') {
        posthog.capture('performance_metric', {
          metric: metricName,
          value,
          ...metadata,
          sessionId: getSessionId()
        });
      }
      logger.debug(`Performance: ${metricName}`, { value, ...metadata });
    } catch (error) {
      logger.error('Performance tracking failed', error);
    }
  },

  // Track Core Web Vitals
  trackWebVitals: () => {
    if (typeof window === 'undefined') return;

    try {
      // Track LCP (Largest Contentful Paint)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        const lcp = lastEntry.renderTime || lastEntry.loadTime;
        analytics.trackPerformance('LCP', lcp, { unit: 'ms' });
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      // Track FID (First Input Delay)
      new PerformanceObserver((list) => {
        const entries = list.getEntries() as any[];
        entries.forEach((entry) => {
          const fid = entry.processingStart - entry.startTime;
          analytics.trackPerformance('FID', fid, { unit: 'ms' });
        });
      }).observe({ type: 'first-input', buffered: true });

      // Track CLS (Cumulative Layout Shift)
      let clsValue = 0;
      new PerformanceObserver((list) => {
        const entries = list.getEntries() as any[];
        entries.forEach((entry) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        analytics.trackPerformance('CLS', clsValue, { unit: 'score' });
      }).observe({ type: 'layout-shift', buffered: true });

      // Track TTFB (Time to First Byte)
      const navigation = performance.getEntriesByType('navigation')[0] as any;
      if (navigation) {
        const ttfb = navigation.responseStart - navigation.requestStart;
        analytics.trackPerformance('TTFB', ttfb, { unit: 'ms' });
      }

      // Track FCP (First Contentful Paint)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstEntry = entries[0] as any;
        analytics.trackPerformance('FCP', firstEntry.startTime, { unit: 'ms' });
      }).observe({ type: 'paint', buffered: true });
    } catch (error) {
      logger.debug('Web Vitals tracking not supported', { error });
    }
  },

  // Track errors for analytics aggregation
  trackError: (errorName: string, errorDetails?: Record<string, any>) => {
    try {
      if (import.meta.env.PROD && typeof posthog !== 'undefined') {
        posthog.capture('error_occurred', {
          error: errorName,
          ...errorDetails,
          sessionId: getSessionId(),
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      logger.error('Error analytics tracking failed', error);
    }
  }
};

// Track AI chat events
export const trackChatEvent = (event: string, metadata?: Record<string, any>) => {
  try {
    if (import.meta.env.PROD && typeof posthog !== 'undefined') {
      posthog.capture(`chat_${event}`, {
        ...metadata,
        sessionId: getSessionId(),
        timestamp: new Date().toISOString()
      });
    }
    logger.debug(`Chat event: ${event}`, metadata);
  } catch (error) {
    logger.error('Chat event tracking failed', error);
  }
};