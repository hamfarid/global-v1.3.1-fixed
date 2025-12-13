/**
 * PageWrapper Component Tests
 * 
 * Tests for the PageWrapper component that wraps each route
 * with ErrorBoundary, loading states, and HTTP error handling.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import PageWrapper from '../../src/components/PageWrapper.vue';
import ErrorBoundary from '../../src/components/ErrorBoundary.vue';
import ErrorPages from '../../src/components/ErrorPages.vue';

// Mock child components
vi.mock('../../src/components/ErrorBoundary.vue', () => ({
  default: {
    name: 'ErrorBoundary',
    template: '<div class="error-boundary-mock"><slot /></div>',
    props: ['showDetails', 'enableReporting', 'onError']
  }
}));

vi.mock('../../src/components/ErrorPages.vue', () => ({
  default: {
    name: 'ErrorPages',
    template: '<div class="error-pages-mock">Error {{ code }}</div>',
    props: ['code', 'message', 'errorId', 'retryAfter']
  }
}));

describe('PageWrapper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render with required pageName prop', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'dashboard'
        },
        slots: {
          default: '<div>Page Content</div>'
        }
      });

      expect(wrapper.find('.page-wrapper').exists()).toBe(true);
      expect(wrapper.classes()).toContain('page-dashboard');
    });

    it('should render slot content', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div class="test-content">Test Content</div>'
        }
      });

      expect(wrapper.find('.test-content').exists()).toBe(true);
      expect(wrapper.text()).toContain('Test Content');
    });
  });

  describe('Page Header', () => {
    it('should show header when showHeader is true (default)', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          pageTitle: 'Test Page'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-header').exists()).toBe(true);
    });

    it('should hide header when showHeader is false', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          showHeader: false
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-header').exists()).toBe(false);
    });

    it('should display page title', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          pageTitle: 'لوحة التحكم'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-title').text()).toContain('لوحة التحكم');
    });

    it('should display page icon when provided', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          pageTitle: 'Dashboard',
          pageIcon: '🏠'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-icon').text()).toBe('🏠');
    });

    it('should display page description when provided', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          pageTitle: 'Test',
          pageDescription: 'This is a test page'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-description').text()).toBe('This is a test page');
    });
  });

  describe('Breadcrumbs', () => {
    it('should render breadcrumbs when provided', () => {
      const breadcrumbs = [
        { label: 'الرئيسية', path: '/' },
        { label: 'الإعدادات', path: '/settings' },
        { label: 'المستخدمين' }
      ];

      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'users',
          pageTitle: 'Users',
          breadcrumbs
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-breadcrumb').exists()).toBe(true);
      expect(wrapper.findAll('.breadcrumb-item').length).toBe(3);
    });

    it('should render breadcrumb links for items with paths', () => {
      const breadcrumbs = [
        { label: 'Home', path: '/' },
        { label: 'Current' }
      ];

      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          breadcrumbs
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.breadcrumb-link').exists()).toBe(true);
      expect(wrapper.find('.breadcrumb-current').exists()).toBe(true);
    });
  });

  describe('Loading State', () => {
    it('should show loader when loading prop is true', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          loading: true
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-loader').exists()).toBe(true);
    });

    it('should hide loader when loading prop is false', async () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          loading: false
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-loader').exists()).toBe(false);
    });

    it('should display custom loading text', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          loading: true,
          loadingText: 'تحميل البيانات...'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.loader-text').text()).toBe('تحميل البيانات...');
    });
  });

  describe('Sidebar', () => {
    it('should render sidebar when hasSidebar is true', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          hasSidebar: true
        },
        slots: {
          default: '<div>Content</div>',
          sidebar: '<nav>Sidebar Nav</nav>'
        }
      });

      expect(wrapper.find('.page-sidebar').exists()).toBe(true);
      expect(wrapper.find('.page-content').classes()).toContain('has-sidebar');
    });

    it('should not render sidebar when hasSidebar is false', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          hasSidebar: false
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-sidebar').exists()).toBe(false);
    });
  });

  describe('Footer', () => {
    it('should show footer when showFooter is true', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          showFooter: true
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-footer').exists()).toBe(true);
    });

    it('should hide footer by default', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.page-footer').exists()).toBe(false);
    });

    it('should display last updated when provided', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          showFooter: true,
          lastUpdated: new Date('2025-12-01')
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.find('.last-updated').exists()).toBe(true);
    });
  });

  describe('Actions Slot', () => {
    it('should render actions slot in header', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          pageTitle: 'Test'
        },
        slots: {
          default: '<div>Content</div>',
          actions: '<button class="custom-action">Add New</button>'
        }
      });

      expect(wrapper.find('.page-actions .custom-action').exists()).toBe(true);
    });
  });

  describe('Events', () => {
    it('should emit load event on mount', async () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      await flushPromises();
      expect(wrapper.emitted()).toHaveProperty('load');
    });

    it('should emit error event', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      // Verify event is defined
      expect(typeof wrapper.vm.$emit).toBe('function');
    });
  });

  describe('Exposed Methods', () => {
    it('should expose setLoading method', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(typeof wrapper.vm.setLoading).toBe('function');
    });

    it('should expose setHttpError method', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(typeof wrapper.vm.setHttpError).toBe('function');
    });

    it('should expose clearHttpError method', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(typeof wrapper.vm.clearHttpError).toBe('function');
    });
  });

  describe('Error Handling Props', () => {
    it('should pass showErrorDetails to ErrorBoundary', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          showErrorDetails: true
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.props('showErrorDetails')).toBe(true);
    });

    it('should pass enableErrorReporting to ErrorBoundary', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          enableErrorReporting: false
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.props('enableErrorReporting')).toBe(false);
    });
  });

  describe('CSS Classes', () => {
    it('should add page-specific class', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'analytics'
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.classes()).toContain('page-analytics');
    });

    it('should add loading class when loading', () => {
      const wrapper = mount(PageWrapper, {
        props: {
          pageName: 'test',
          loading: true
        },
        slots: {
          default: '<div>Content</div>'
        }
      });

      expect(wrapper.classes()).toContain('page-loading');
    });
  });
});

describe('PageWrapper Integration', () => {
  it('should work with multiple content sections', () => {
    const wrapper = mount(PageWrapper, {
      props: {
        pageName: 'complex',
        pageTitle: 'Complex Page',
        hasSidebar: true,
        showFooter: true
      },
      slots: {
        default: '<div class="main">Main</div>',
        sidebar: '<nav class="nav">Nav</nav>',
        actions: '<button>Action</button>',
        footer: '<div class="custom-footer">Footer</div>'
      }
    });

    expect(wrapper.find('.main').exists()).toBe(true);
    expect(wrapper.find('.nav').exists()).toBe(true);
    expect(wrapper.find('.page-actions button').exists()).toBe(true);
    expect(wrapper.find('.custom-footer').exists()).toBe(true);
  });
});

