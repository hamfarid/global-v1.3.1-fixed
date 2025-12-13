/**
 * Reset Password Flow Tests
 * 
 * Tests for ForgotPassword and ResetPassword components
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import ForgotPassword from '../../src/components/ForgotPassword.vue';
import ResetPassword from '../../src/components/ResetPassword.vue';

// Mock fetch globally
global.fetch = vi.fn();

// Mock window.location
const mockLocation = {
  href: '',
  search: '?token=test-token'
};

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true
});

describe('ForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetch.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render the forgot password form', () => {
      const wrapper = mount(ForgotPassword);

      expect(wrapper.find('.forgot-password-page').exists()).toBe(true);
      expect(wrapper.find('.auth-card').exists()).toBe(true);
    });

    it('should display Arabic title', () => {
      const wrapper = mount(ForgotPassword);

      expect(wrapper.find('.auth-title').text()).toBe('نسيت كلمة المرور؟');
    });

    it('should have email input field', () => {
      const wrapper = mount(ForgotPassword);

      expect(wrapper.find('input[type="email"]').exists()).toBe(true);
    });

    it('should have submit button', () => {
      const wrapper = mount(ForgotPassword);

      expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
    });

    it('should have back to login link', () => {
      const wrapper = mount(ForgotPassword);

      expect(wrapper.find('.form-link').exists()).toBe(true);
    });
  });

  describe('Form Validation', () => {
    it('should show error when email is empty', async () => {
      const wrapper = mount(ForgotPassword);

      await wrapper.find('form').trigger('submit');

      expect(wrapper.find('.form-error').text()).toBe('البريد الإلكتروني مطلوب');
    });

    it('should show error for invalid email format', async () => {
      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('invalid-email');
      await wrapper.find('form').trigger('submit');

      expect(wrapper.find('.form-error').text()).toBe('البريد الإلكتروني غير صالح');
    });

    it('should accept valid email', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.success-message').exists()).toBe(true);
    });
  });

  describe('API Integration', () => {
    it('should call forgot-password API on submit', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(fetch).toHaveBeenCalledWith('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@example.com' })
      });
    });

    it('should show error message on API failure', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: 'Server error' })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.alert-error').exists()).toBe(true);
    });

    it('should handle network errors', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.alert-error').text()).toContain('خطأ في الاتصال');
    });
  });

  describe('Success State', () => {
    it('should show success message after successful submission', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.success-message').exists()).toBe(true);
      expect(wrapper.find('.success-icon').text()).toBe('✅');
    });

    it('should display submitted email in success message', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('user@test.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.text()).toContain('user@test.com');
    });

    it('should have resend button in success state', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.success-actions').exists()).toBe(true);
    });
  });

  describe('Events', () => {
    it('should emit submit event on successful submission', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.emitted()).toHaveProperty('submit');
      expect(wrapper.emitted('submit')[0]).toEqual([{ email: 'test@example.com' }]);
    });

    it('should emit navigate event when clicking back to login', async () => {
      const wrapper = mount(ForgotPassword);

      await wrapper.find('.form-link').trigger('click');

      expect(wrapper.emitted()).toHaveProperty('navigate');
      expect(wrapper.emitted('navigate')[0]).toEqual(['login']);
    });
  });

  describe('Loading State', () => {
    it('should show loading state during API call', async () => {
      fetch.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      wrapper.find('form').trigger('submit');

      await wrapper.vm.$nextTick();
      expect(wrapper.find('.btn-loader').exists()).toBe(true);
    });

    it('should disable input during loading', async () => {
      fetch.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      const wrapper = mount(ForgotPassword);

      await wrapper.find('input[type="email"]').setValue('test@example.com');
      wrapper.find('form').trigger('submit');

      await wrapper.vm.$nextTick();
      expect(wrapper.find('input[type="email"]').attributes('disabled')).toBeDefined();
    });
  });
});

describe('ResetPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetch.mockReset();
    mockLocation.search = '?token=valid-token';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render the reset password form', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      expect(wrapper.find('.reset-password-page').exists()).toBe(true);
    });

    it('should display Arabic title', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      expect(wrapper.find('.auth-title').text()).toBe('إعادة تعيين كلمة المرور');
    });

    it('should have password input fields', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      expect(wrapper.find('#password').exists()).toBe(true);
      expect(wrapper.find('#confirmPassword').exists()).toBe(true);
    });
  });

  describe('Token Validation', () => {
    it('should verify token on mount', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      mount(ResetPassword, {
        props: { token: 'test-token' }
      });

      await flushPromises();

      expect(fetch).toHaveBeenCalledWith('/api/auth/verify-reset-token?token=test-token');
    });

    it('should show error state for invalid token', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ valid: false })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'invalid-token' }
      });

      await flushPromises();

      expect(wrapper.find('.error-state').exists()).toBe(true);
      expect(wrapper.text()).toContain('رابط غير صالح');
    });
  });

  describe('Password Requirements', () => {
    it('should display password requirements', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      expect(wrapper.find('.password-requirements').exists()).toBe(true);
    });

    it('should mark requirements as met when fulfilled', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ss123');
      await wrapper.vm.$nextTick();

      const metRequirements = wrapper.findAll('.requirement.met');
      expect(metRequirements.length).toBeGreaterThan(0);
    });
  });

  describe('Password Strength', () => {
    it('should show password strength indicator', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('weak');

      expect(wrapper.find('.password-strength').exists()).toBe(true);
    });

    it('should update strength indicator based on password', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ssword123!');

      expect(wrapper.find('.strength-text').text()).toContain('قوية');
    });
  });

  describe('Password Match', () => {
    it('should show match indicator when passwords match', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ss123');
      await wrapper.find('#confirmPassword').setValue('StrongP@ss123');

      expect(wrapper.find('.match-indicator.matched').exists()).toBe(true);
    });

    it('should show error when passwords do not match', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ss123');
      await wrapper.find('#confirmPassword').setValue('DifferentP@ss456');

      expect(wrapper.find('.match-indicator').exists()).toBe(true);
      expect(wrapper.find('.match-indicator.matched').exists()).toBe(false);
    });
  });

  describe('Form Submission', () => {
    it('should call reset-password API on valid submission', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      // Fill in strong password
      await wrapper.find('#password').setValue('StrongP@ss123!');
      await wrapper.find('#confirmPassword').setValue('StrongP@ss123!');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(fetch).toHaveBeenCalledWith('/api/auth/reset-password', expect.any(Object));
    });

    it('should show success state after password reset', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ss123!');
      await wrapper.find('#confirmPassword').setValue('StrongP@ss123!');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.find('.success-message').exists()).toBe(true);
      expect(wrapper.text()).toContain('تم تغيير كلمة المرور بنجاح');
    });
  });

  describe('Password Visibility Toggle', () => {
    it('should toggle password visibility', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      const passwordInput = wrapper.find('#password');
      expect(passwordInput.attributes('type')).toBe('password');

      await wrapper.find('.password-toggle').trigger('click');
      expect(wrapper.find('#password').attributes('type')).toBe('text');
    });
  });

  describe('Events', () => {
    it('should emit submit event on successful reset', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('#password').setValue('StrongP@ss123!');
      await wrapper.find('#confirmPassword').setValue('StrongP@ss123!');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true })
      });

      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(wrapper.emitted()).toHaveProperty('submit');
    });

    it('should emit navigate event for login', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ valid: true })
      });

      const wrapper = mount(ResetPassword, {
        props: { token: 'valid-token' }
      });

      await flushPromises();

      await wrapper.find('.form-link').trigger('click');

      expect(wrapper.emitted()).toHaveProperty('navigate');
      expect(wrapper.emitted('navigate')[0]).toEqual(['login']);
    });
  });
});

