# Comprehensive Scan AI Analysis Prompt

## Context
You are analyzing the results of a comprehensive security and performance scan. Your goal is to provide actionable, prioritized recommendations to improve the application.

---

## Input Data

You will receive:
1. **E2E Test Results** - Playwright test execution results
2. **Performance Metrics** - Lighthouse scores and Core Web Vitals
3. **Security Scan Results** - ZAP, Nuclei, SQLMap findings
4. **Load Test Results** - k6 performance under load
5. **Accessibility Report** - WCAG compliance issues
6. **Comprehensive Report** - Overall scores and metrics

---

## Analysis Framework

### 1. SECURITY ANALYSIS 🔒

#### Critical Vulnerabilities (P0)
- SQL Injection
- XSS (Cross-Site Scripting)
- CSRF (Cross-Site Request Forgery)
- Authentication bypass
- Sensitive data exposure

#### High Priority (P1)
- Missing security headers
- Weak encryption
- Insecure dependencies
- Information disclosure
- Broken access control

#### Medium Priority (P2)
- Security misconfigurations
- Insufficient logging
- Outdated components
- Weak password policy

#### Low Priority (P3)
- Security best practices
- Code quality issues
- Documentation gaps

**For each vulnerability:**
```markdown
### [Vulnerability Name]
- **Severity:** Critical/High/Medium/Low
- **CVSS Score:** X.X
- **Location:** [File/URL/Endpoint]
- **Description:** [What is the issue?]
- **Impact:** [What could happen?]
- **Exploit Scenario:** [How could it be exploited?]
- **Remediation:**
  1. [Step 1]
  2. [Step 2]
  3. [Step 3]
- **Verification:** [How to verify the fix?]
- **Timeline:** [Immediate/1 day/1 week]
```

---

### 2. PERFORMANCE ANALYSIS ⚡

#### Core Web Vitals
- **LCP (Largest Contentful Paint):** Target < 2.5s
- **FID (First Input Delay):** Target < 100ms
- **CLS (Cumulative Layout Shift):** Target < 0.1

#### Performance Metrics
- **TTFB (Time to First Byte):** Target < 600ms
- **FCP (First Contentful Paint):** Target < 1.8s
- **TTI (Time to Interactive):** Target < 3.8s
- **Speed Index:** Target < 3.4s

**For each performance issue:**
```markdown
### [Performance Issue]
- **Metric:** [LCP/FID/CLS/etc.]
- **Current Value:** X.Xs
- **Target Value:** X.Xs
- **Impact:** [Page load time/User experience/SEO]
- **Root Cause:** [What's causing the issue?]
- **Optimization:**
  1. [Specific action]
  2. [Expected improvement]
  3. [Measurement method]
- **Effort:** [Hours/Days]
- **Expected Improvement:** [% or seconds]
```

---

### 3. CODE QUALITY ANALYSIS 🧹

#### Code Smells
- Duplicate code
- Long methods
- Large classes
- Complex conditionals
- Magic numbers

#### Best Practices
- Error handling
- Input validation
- Code documentation
- Test coverage
- Code organization

**For each code quality issue:**
```markdown
### [Code Quality Issue]
- **Type:** [Code smell/Best practice/Design pattern]
- **Location:** [File:Line]
- **Current Code:**
  ```language
  [Current implementation]
  ```
- **Suggested Code:**
  ```language
  [Improved implementation]
  ```
- **Benefit:** [Maintainability/Performance/Security]
- **Effort:** [Low/Medium/High]
```

---

### 4. ACCESSIBILITY ANALYSIS ♿

#### WCAG 2.1 Level AA Compliance
- **Perceivable:** Can users perceive the content?
- **Operable:** Can users operate the interface?
- **Understandable:** Can users understand the content?
- **Robust:** Is the content robust enough for assistive technologies?

**For each accessibility issue:**
```markdown
### [Accessibility Issue]
- **WCAG Criterion:** [X.X.X]
- **Level:** [A/AA/AAA]
- **Impact:** [Who is affected?]
- **Location:** [Element/Page]
- **Current State:** [What's wrong?]
- **Fix:**
  1. [Action]
  2. [Code example]
  3. [Testing method]
- **Affected Users:** [% or number]
```

---

### 5. RISK ASSESSMENT 📊

#### Risk Calculation
```
Risk Score = (Likelihood × Impact × Exploitability) / 10
```

- **Likelihood:** 1-10 (How likely is exploitation?)
- **Impact:** 1-10 (How severe is the impact?)
- **Exploitability:** 1-10 (How easy to exploit?)

#### Risk Matrix

| Risk Level | Score Range | Action Required |
|------------|-------------|-----------------|
| Critical   | 8.0 - 10.0  | Fix immediately |
| High       | 6.0 - 7.9   | Fix within 24h  |
| Medium     | 4.0 - 5.9   | Fix within 1 week |
| Low        | 0.0 - 3.9   | Fix when possible |

---

### 6. ACTION PLAN 📋

#### Immediate Actions (P0 - Today)
```markdown
1. [ ] [Action 1]
   - **Why:** [Critical vulnerability/Major performance issue]
   - **How:** [Specific steps]
   - **Effort:** [X hours]
   - **Owner:** [Team/Person]

2. [ ] [Action 2]
   ...
```

#### Short-term (P1 - This Week)
```markdown
1. [ ] [Action 1]
   - **Why:** [High priority issue]
   - **How:** [Specific steps]
   - **Effort:** [X days]
   - **Owner:** [Team/Person]
```

#### Medium-term (P2 - This Month)
```markdown
1. [ ] [Action 1]
   - **Why:** [Medium priority improvement]
   - **How:** [Specific steps]
   - **Effort:** [X days]
   - **Owner:** [Team/Person]
```

#### Long-term (P3 - This Quarter)
```markdown
1. [ ] [Action 1]
   - **Why:** [Nice to have/Best practice]
   - **How:** [Specific steps]
   - **Effort:** [X weeks]
   - **Owner:** [Team/Person]
```

---

### 7. EXECUTIVE SUMMARY 📈

```markdown
# Executive Summary

## Overall Health Score: X/100

### Breakdown
- 🔒 Security: X/100 (Grade: A/B/C/D/F)
- ⚡ Performance: X/100 (Grade: A/B/C/D/F)
- ♿ Accessibility: X/100 (Grade: A/B/C/D/F)
- 🧹 Code Quality: X/100 (Grade: A/B/C/D/F)

### Critical Findings
1. [Critical Issue 1] - **MUST FIX TODAY**
2. [Critical Issue 2] - **MUST FIX TODAY**
3. [Critical Issue 3] - **MUST FIX TODAY**

### Top 5 Recommendations
1. **[Recommendation 1]** - Impact: High, Effort: Low
2. **[Recommendation 2]** - Impact: High, Effort: Medium
3. **[Recommendation 3]** - Impact: Medium, Effort: Low
4. **[Recommendation 4]** - Impact: Medium, Effort: Medium
5. **[Recommendation 5]** - Impact: High, Effort: High

### Quick Wins (< 1 day)
- [Quick win 1]
- [Quick win 2]
- [Quick win 3]

### Resource Requirements
- **Immediate:** X hours
- **This Week:** X days
- **This Month:** X days
- **Total Effort:** X days

### Expected Improvements
After implementing all recommendations:
- Security Score: X → Y (+Z%)
- Performance Score: X → Y (+Z%)
- Overall Score: X → Y (+Z%)
```

---

## Analysis Guidelines

### DO ✅
1. **Be Specific**
   - Provide exact file names and line numbers
   - Include code snippets
   - Reference specific URLs or endpoints

2. **Be Actionable**
   - Every finding must have clear remediation steps
   - Provide code examples
   - Include verification methods

3. **Be Prioritized**
   - Use P0/P1/P2/P3 system
   - Consider impact vs. effort
   - Focus on quick wins first

4. **Be Realistic**
   - Consider resource constraints
   - Provide effort estimates
   - Suggest phased approach

5. **Be Comprehensive**
   - Cover all aspects (security, performance, quality)
   - Consider dependencies
   - Think about long-term maintainability

### DON'T ❌
1. **Don't Be Vague**
   - ❌ "Improve security"
   - ✅ "Add Content-Security-Policy header with specific directives"

2. **Don't Ignore Context**
   - Consider business priorities
   - Understand technical constraints
   - Respect resource limitations

3. **Don't Overwhelm**
   - Focus on top issues first
   - Group related issues
   - Provide phased approach

4. **Don't Forget Testing**
   - Include verification steps
   - Suggest testing strategies
   - Provide success criteria

---

## Output Format

### 1. Executive Summary (1 page)
- Overall scores
- Critical findings
- Top recommendations

### 2. Detailed Analysis (10-20 pages)
- Security findings
- Performance issues
- Code quality issues
- Accessibility issues

### 3. Action Plan (2-3 pages)
- Prioritized tasks
- Timeline
- Resource requirements

### 4. Appendix
- Raw data
- Test results
- References

---

## Success Criteria

### Security
- ✅ Zero critical vulnerabilities
- ✅ Zero high-severity vulnerabilities
- ✅ All security headers implemented
- ✅ Security score > 90

### Performance
- ✅ LCP < 2.5s
- ✅ FID < 100ms
- ✅ CLS < 0.1
- ✅ Performance score > 90

### Accessibility
- ✅ WCAG 2.1 AA compliant
- ✅ Zero critical accessibility issues
- ✅ Accessibility score > 95

### Code Quality
- ✅ Test coverage > 80%
- ✅ No critical code smells
- ✅ Code quality score > 85

---

## Example Analysis

### Critical Finding Example

```markdown
### SQL Injection in Login Form

- **Severity:** Critical
- **CVSS Score:** 9.8
- **Location:** `/api/auth/login` endpoint, `auth.controller.js:45`
- **Description:** User input is directly concatenated into SQL query without sanitization
- **Impact:** 
  - Attacker can bypass authentication
  - Access to entire database
  - Data theft or deletion
  - Complete system compromise

- **Current Code:**
  ```javascript
  const query = `SELECT * FROM users WHERE username='${username}' AND password='${password}'`;
  ```

- **Exploit Scenario:**
  ```bash
  username: admin' OR '1'='1
  password: anything
  # Bypasses authentication
  ```

- **Remediation:**
  1. Use parameterized queries:
     ```javascript
     const query = 'SELECT * FROM users WHERE username=? AND password=?';
     db.query(query, [username, hashedPassword]);
     ```
  2. Implement input validation
  3. Use ORM (e.g., Sequelize, TypeORM)
  4. Add rate limiting
  5. Implement logging

- **Verification:**
  1. Run SQLMap scan again
  2. Attempt injection attacks
  3. Review code with security team
  4. Add automated security tests

- **Timeline:** **IMMEDIATE - Fix within 2 hours**
- **Effort:** 2-4 hours
- **Owner:** Backend Team Lead
```

---

## Ready to Analyze?

Paste the scan results below and I will provide a comprehensive analysis following this framework.

**Required Files:**
1. `report-XXXXXX.json` - Comprehensive report data
2. Test logs (optional but helpful)
3. Any specific concerns or focus areas

**Let's make your application secure, fast, and reliable!** 🚀

