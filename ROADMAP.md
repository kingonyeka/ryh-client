# Frontend Development Roadmap & Deliverables

**Reclaim Your Health: patient web app & admin app**

|                      |                                                                     |
| -------------------- | ------------------------------------------------------------------- |
| **Timeline**         | 12 weeks: Monday 23 November 2026 to Sunday 14 February 2027        |
| **Last updated**     | Thursday 10 December 2026 (Week 3)                                  |
| **Overall progress** | 38 of 115 tasks completed (33%) · 13 more built and awaiting review |

**Status key**

| Symbol | Status       | Meaning                                                                                                                              |
| ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| ✅     | Completed    | Built, tested and live on the preview site                                                                                           |
| 👀     | Under Review | Built and tested, waiting for final review before it goes live                                                                       |
| 🔄     | In Progress  | Being worked on now                                                                                                                  |
| ⏳     | Not Started  | Scheduled for its week                                                                                                               |
| ⛔     | Blocked      | Can't be finished until something outside our control arrives (see [section 8](#8-dependencies-and-outstanding-client-requirements)) |

Tasks marked **Needs designs** are scheduled as normal and become ⛔ Blocked only if their designs
haven't arrived by the start of their week.

---

## Contents

1. [Progress at a glance](#1-progress-at-a-glance)
2. [Project overview](#2-project-overview)
3. [Development scope and objectives](#3-development-scope-and-objectives)
4. [Three-month timeline overview](#4-three-month-timeline-overview)
5. [Weekly task breakdown](#5-weekly-task-breakdown)
6. [Revision and timeline policy](#6-revision-and-timeline-policy)
7. [Change requests](#7-change-requests)
8. [Dependencies and outstanding client requirements](#8-dependencies-and-outstanding-client-requirements)
9. [Final delivery checklist](#9-final-delivery-checklist)

---

## 1. Progress at a glance

| Month | Weeks | Focus                                               | Done   | Under review | Total   | Progress             |
| ----- | ----- | --------------------------------------------------- | ------ | ------------ | ------- | -------------------- |
| 1     | 1–4   | Foundations, accounts, website, assessment, booking | 38     | 13           | 53      | `███████░░░` 72%     |
| 2     | 5–8   | Patient dashboard, consultations, video visits      | 0      | 0            | 25      | `░░░░░░░░░░` 0%      |
| 3     | 9–12  | Learning, admin app, testing and delivery           | 0      | 0            | 37      | `░░░░░░░░░░` 0%      |
|       |       | **Total**                                           | **38** | **13**       | **115** | `███░░░░░░░` **33%** |

Each task is ticked as soon as it's finished. This table is brought up to date at the end of
every week.

---

## 2. Project overview

Reclaim Your Health is a medical weight-loss service led by Dr. Dieter. This project delivers the
two web applications people use to reach it:

- **The patient web app:** the public website, account sign-up and log-in, the free health
  assessment, booking and paying for consultations, enrolling in the 12-Week Metabolic Reset, and
  the signed-in patient portal (dashboard, consultations, video visits, reports, learning, weight
  tracking and messages).
- **The admin app:** the tools Dr. Dieter and the care team use to manage their team, their
  calendar, consultations, reports, the 12-week program and course content.

The backend (the servers and database these apps talk to) is built separately by the backend
team. Several features depend on it, as noted in [section 8](#8-dependencies-and-outstanding-client-requirements).

---

## 3. Development scope and objectives

### Objectives

- Build every agreed screen to match the approved designs on desktop and mobile, and make it work
  well on every screen size in between and on large monitors.
- Connect every screen to the live backend, with clear loading, empty and error states.
- Keep patient data private and secure throughout. This is a health product.
- Make the apps accessible: keyboard friendly, readable contrast, labelled forms.
- Back every feature with automated tests that run on every change.

### In scope

- Public website: 9 pages.
- Account sign-up, log-in, password recovery, and Google and Apple sign-in.
- Health assessment and personalised profile.
- Consultation booking and secure payments (card payments, plus Paystack for Nigeria, Ghana, Kenya
  and South Africa).
- 12-Week Metabolic Reset enrolment and program dashboard.
- Patient portal: dashboard, consultations, video visits, reports, learning and courses, weight
  journey, messages, calendar, profile and settings.
- Admin app for Dr. Dieter and the care team.
- Testing across browsers and devices, an accessibility audit, and handover.

### Not in the current scope (can be added by agreement)

- Production go-live set-up (custom domain and production configuration).
- Website analytics and search-engine (SEO) set-up.
- Content Security Policy hardening.
- Backend and server development (handled by the backend team).

---

## 4. Three-month timeline overview

| Month                                                | Week | Dates                    | Milestone                                         | Status          |
| ---------------------------------------------------- | ---- | ------------------------ | ------------------------------------------------- | --------------- |
| **Month 1:** foundations and first release           | 1    | 23–29 Nov 2026           | Foundations and sign-up                           | ✅ Completed    |
|                                                      | 2    | 30 Nov – 6 Dec 2026      | Accounts, log-in and profile                      | ✅ Completed    |
|                                                      | 3    | 7–13 Dec 2026            | Public website and health assessment              | ✅ Completed    |
|                                                      | 4    | 14–20 Dec 2026           | Assessment results, booking and payments          | 👀 Under Review |
| **Month 2:** patient portal                          | 5    | 21–27 Dec 2026           | Dashboard home (lighter holiday week)             | ⏳ Not Started  |
|                                                      | 6    | 28 Dec 2026 – 3 Jan 2027 | Consultations and calendar (lighter holiday week) | ⏳ Not Started  |
|                                                      | 7    | 4–10 Jan 2027            | Rescheduling and video consultations              | ⏳ Not Started  |
|                                                      | 8    | 11–17 Jan 2027           | 12-week program dashboard and reports             | ⏳ Not Started  |
| **Month 3:** remaining features, admin app, delivery | 9    | 18–24 Jan 2027           | Learning, courses and remaining patient screens   | ⏳ Not Started  |
|                                                      | 10   | 25–31 Jan 2027           | Admin app, part 1                                 | ⏳ Not Started  |
|                                                      | 11   | 1–7 Feb 2027             | Admin app, part 2, and pending connections        | ⏳ Not Started  |
|                                                      | 12   | 8–14 Feb 2027            | Testing, final revisions and handover             | ⏳ Not Started  |

The first 12-Week Metabolic Reset group starts on **Monday 11 January 2027**, so the program
dashboard is scheduled for that week.

---

## 5. Weekly task breakdown

## Month 1: foundations and first release

### Week 1 · 23–29 Nov 2026 · Foundations and sign-up

✅ 8 of 8 completed

- [x] **Project set-up and automated quality checks**: the app's foundation, with checks that run on every change so mistakes are caught early. · ✅ Completed · High
- [x] **Brand look and feel**: Reclaim's colours, typography and logo, set up to match the designs. · ✅ Completed · High
- [x] **Core form components**: text fields, buttons, checkboxes, a 6-digit code input, a password field with show/hide, and pop-up messages. · ✅ Completed · High
- [x] **Sign-up step 1: Your details**: new patients enter their name, email and (optionally) their mobile number. · ✅ Completed · High
- [x] **Sign-up step 2: Verification code**: patients enter the code emailed to them, with a resend option and countdown. · ✅ Completed · High
- [x] **Sign-up step 3: Create a password**: password creation with a live strength meter. · ✅ Completed · High
- [x] **Account ready screen and welcome message**: confirmation on finishing sign-up, and a welcome message on arrival. · ✅ Completed · Medium
- [x] **Temporary "coming soon" page**: a holding page with a sign-up link while the full website was built. · ✅ Completed · Low

### Week 2 · 30 Nov – 6 Dec 2026 · Accounts, log-in and profile

✅ 16 of 16 completed

- [x] **Preview website with automatic updates**: a live preview site that updates itself after each approved change. · ✅ Completed · High
- [x] **Secure sign-in sessions**: patients stay signed in when they reload the page, and sessions renew securely in the background. · ✅ Completed · High
- [x] **Sign-up connected to the live account system**: sign-up now creates real accounts. · ✅ Completed · High
- [x] **Complete design system and preview page**: every colour, text style and component state (hover, focus, error, disabled) in one place, with an internal preview page. · ✅ Completed · Medium
- [x] **Log in with a password**: including clear messages for a wrong password, a temporarily locked account and an email with no account. · ✅ Completed · High
- [x] **Sign in with an emailed link**: a passwordless option where patients get a one-click sign-in link by email. · ✅ Completed · Medium
- [x] **Forgot and reset password**: request a reset link, choose a new password, and handle links that have expired. · ✅ Completed · High
- [x] **Friendly error messages and sign-in redirects**: clear messages when the service is busy; signed-in patients go straight to their portal. · ✅ Completed · Medium
- [x] **Patient portal header and user menu**: the portal's top navigation, with the patient's name, a profile menu and log out. · ✅ Completed · High
- [x] **New-member home screen**: the welcome screen for patients with nothing booked yet, pointing them to the free assessment. · ✅ Completed · High
- [x] **Profile and settings: personal details**: patients view and edit their details. · ✅ Completed · High
- [x] **Profile photo upload with cropping**: upload, reposition, zoom, remove and undo. · ✅ Completed · Medium
- [x] **Change password from settings**: with confirmation once it's updated. · ✅ Completed · Medium
- [x] **Notification preferences**: choose email, text and in-app notifications for each topic, with quiet hours. · ✅ Completed · Medium
- [x] **Payments and receipts**: billing history, with receipts to view, download as a PDF or email. · ✅ Completed · High
- [x] **Automated tests for profile and settings**: the whole profile area is clicked through automatically on every change. · ✅ Completed · Medium

### Week 3 · 7–13 Dec 2026 · Public website and health assessment

✅ 14 of 14 completed

- [x] **Website home page**: hero with rotating reviews, the "six drivers" explorer, consultations, the 12-week program, courses, member stories, FAQ and a closing call to action. · ✅ Completed · High
- [x] **About page**: values, Dr. Dieter's story, the physician section and how we work. · ✅ Completed · High
- [x] **12-Week Metabolic Reset page**: the next start date, who it's for, the 12 modules, a typical week, the coach and FAQ. · ✅ Completed · High
- [x] **Courses page**: featured course, course search, a comparison table and a free video. · ✅ Completed · Medium
- [x] **Contact page with a working form**: messages reach the care team, and the sender sees a confirmation with a reference number. · ✅ Completed · High
- [x] **Products page (Unicity)**: categories, search and pages; each product opens on Unicity with Dr. Dieter's referral code. · ✅ Completed · Medium
- [x] **Legal pages**: privacy policy, terms of use and medical disclaimer, each with an "On this page" menu. · ✅ Completed · High
- [x] **Website header, footer and mobile menu**: navigation on every page, with a menu for phones and tablets. · ✅ Completed · High
- [x] **Responsive website**: works on phones (from the smallest), tablets, laptops and large monitors. · ✅ Completed · High
- [x] **Google sign-in**: "Continue with Google" on sign-up and log-in (live once the Google account is configured; see section 8). · ✅ Completed · Medium
- [x] **Client feedback rounds 1–3 applied**: all three rounds of website feedback. · ✅ Completed · High
- [x] **Automated website checks**: every page's title, headings and links are checked automatically. · ✅ Completed · Medium
- [x] **Health assessment: intro and the 6 questions**: answers save automatically as patients go. · ✅ Completed · High
- [x] **Health assessment: review and submit**: patients check and edit their answers before submitting. · ✅ Completed · High

### Week 4 · 14–20 Dec 2026 · Assessment results, booking and payments

👀 13 built and under review · ⏳ 2 not started

- [ ] **Metabolic-Weight Profile results**: the patient's level, a summary, the driver radar chart and what stands out. · 👀 Under Review · High
- [ ] **Personalised recommendation**: the suggested next step, with "download PDF" and "email my profile". · 👀 Under Review · High
- [ ] **Choose how to start**: Fit Consultation, Strategy Session, the 12-week program or a course. · 👀 Under Review · High
- [ ] **Pick a consultation time**: a calendar in the patient's own time zone; the time is held for 10 minutes, with a message if someone else just took it. · 👀 Under Review · High
- [ ] **Booking details**: name, email and phone for the appointment. · 👀 Under Review · High
- [ ] **Secure payment**: card payments in US dollars, and Paystack for Nigeria, Ghana, Kenya and South Africa, with processing, declined and cancelled screens. · 👀 Under Review · High
- [ ] **Booking confirmation**: the "You're booked" screen. · 👀 Under Review · High
- [ ] **Sign in from the booking email**: guests who paid get a secure link and code to reach their account, and can set a password. · 👀 Under Review · High
- [ ] **12-week program enrolment**: pick a start date, pay in full or in 3 instalments with a 15-minute place hold, "You're in" with calendar links, and a waitlist when groups are full. · 👀 Under Review · High
- [ ] **Pay for a call booked by the care team**: a payment page for appointments the care team books for a patient. · 👀 Under Review · Medium
- [ ] **Website buttons linked to the new journeys**: "Take the free assessment", "Book a consultation" and the program buttons go to the right place. · 👀 Under Review · Medium
- [ ] **Full Unicity product range**: the products page lists all 34 products in Unicity's US store. · 👀 Under Review · Low
- [ ] **Automated tests for the assessment and booking journeys**: a guest's assessment and paid booking are clicked through automatically. · 👀 Under Review · Medium
- [ ] **Client review and approval of this release**: the assessment, booking and payment journeys are reviewed and go live. · ⏳ Not Started · High
- [ ] **Full test payment on the preview site**: a complete booking paid end to end with test cards. · ⏳ Not Started · High

## Month 2: patient portal

### Week 5 · 21–27 Dec 2026 · Dashboard home (lighter holiday week)

⏳ 0 of 4 completed

- [ ] **Dashboard home: consultation and course in progress**: "your consultation starts in…" with Join now, course progress, current weight, and shortcuts to the assessment, purchases and messages. · ⏳ Not Started · High
- [ ] **Dashboard home: other situations**: versions for a course only, a consultation only, and a finished course. · ⏳ Not Started · High
- [ ] **Home "To do" list: screens**: the daily checklist on the home screen, built ready to connect (connection in Week 11). · ⏳ Not Started · Medium
- [ ] **Portal navigation tabs switched on**: Consultations, Learn, Reports and Messages open as each one is delivered. · ⏳ Not Started · Medium

### Week 6 · 28 Dec 2026 – 3 Jan 2027 · Consultations and calendar (lighter holiday week)

⏳ 0 of 4 completed

- [ ] **Consultations list**: upcoming and completed visits, with shortcuts to recordings, recommendations and reports. · ⏳ Not Started · High
- [ ] **Consultation details**: an upcoming follow-up's details, and the view once results are uploaded. · ⏳ Not Started · High
- [ ] **Add consultations to your calendar**: subscribe in Google, Apple or Outlook calendars, which update automatically. · ⏳ Not Started · Medium
- [ ] **My calendar**: month, week and list views of live classes, deadlines and consultations, with "Today" and "Later this week". · ⏳ Not Started · Medium

### Week 7 · 4–10 Jan 2027 · Rescheduling and video consultations

⏳ 0 of 9 completed · ⛔ 1 blocked

- [ ] **Reschedule a consultation**: pick a new time, confirm and see it rescheduled, including when Dr. Dieter asks the patient to move. · ⏳ Not Started · High
- [ ] **Cancel a consultation**: cancel with a full refund, and a clear message once it's within 24 hours. · ⏳ Not Started · High
- [ ] **Camera and microphone check**: patients test their camera and microphone before the call. · ⏳ Not Started · High
- [ ] **Waiting room**: "Dr. Dieter will let you in", including a notice if he's running late. · ⏳ Not Started · High
- [ ] **Video consultation**: patients join the video call with Dr. Dieter in their browser. Waiting on: approval of the video-call service (section 8). · ⛔ Blocked · High
- [ ] **Recording and AI notes consent**: patients agree to (or decline) recording and AI note-taking before joining. · ⏳ Not Started · High
- [ ] **Ask Dr. Dieter a question during the call**: questions sent from the call screen, with his answers shown. · ⏳ Not Started · Medium
- [ ] **Reconnecting and call ended screens**: what patients see if the connection drops and when the call ends. · ⏳ Not Started · Medium
- [ ] **"Your report is ready" and ask a follow-up**: the patient is told their report is ready and can ask a follow-up question. · ⏳ Not Started · Medium

### Week 8 · 11–17 Jan 2027 · 12-week program dashboard and reports

⏳ 0 of 8 completed · the first 12-week group starts on Monday 11 January

- [ ] **Program dashboard: overview**: this week's class, to-dos, resources and overall progress. Needs designs. · ⏳ Not Started · High
- [ ] **Program schedule and live classes**: the class schedule, the class lobby, joining the live class, and rating it afterwards. Needs designs. · ⏳ Not Started · High
- [ ] **Class replays**: watch class recordings, with slides and transcripts. Needs designs. · ⏳ Not Started · Medium
- [ ] **Weekly assignments**: answer, save a draft, attach files, submit and read Dr. Dieter's feedback. Needs designs. · ⏳ Not Started · High
- [ ] **Weekly quizzes**: 5 questions, results with explanations, and retakes. Needs designs. · ⏳ Not Started · Medium
- [ ] **Reports list**: every report approved by Dr. Dieter, searchable, with new ones marked. · ⏳ Not Started · High
- [ ] **Assessment report**: preview and PDF. · ⏳ Not Started · High
- [ ] **Full consultation report**: preview, PDF and share. · ⏳ Not Started · High

## Month 3: remaining features, admin app and delivery

### Week 9 · 18–24 Jan 2027 · Learning, courses and remaining patient screens

⏳ 0 of 9 completed

- [ ] **Learn page and course catalogue**: all programs and courses, with "continue learning", in progress and completed. Needs designs. · ⏳ Not Started · High
- [ ] **Course page and purchase**: course outline, what you'll learn, and unlocking a course with payment. Needs designs. · ⏳ Not Started · High
- [ ] **Course player**: video and reading lessons, progress, "mark as done", notes, transcript and resources. Needs designs. · ⏳ Not Started · High
- [ ] **Certificates**: a certificate when a course or the program is completed, downloadable as a PDF. Needs designs. · ⏳ Not Started · Medium
- [ ] **Completed check-in, recommendations and "Add to my plan": screens**: Dr. Dieter's recommendations, with reminders set up from them (connection in Week 11). · ⏳ Not Started · Medium
- [ ] **Tests and results: screens**: lab results with their healthy ranges and Dr. Dieter's note (connection in Week 11). · ⏳ Not Started · Medium
- [ ] **Rate and review a consultation: screens**: star rating, what went well, optional sharing and thanks (connection in Week 11). · ⏳ Not Started · Medium
- [ ] **Weight journey: screens**: weight trend and milestones, log a weight, check an entry, history and editing (connection in Week 11). · ⏳ Not Started · Medium
- [ ] **Messages: screens**: inbox, search, conversation with Dr. Dieter and the care team, and new messages (connection in Week 11). · ⏳ Not Started · Medium

### Week 10 · 25–31 Jan 2027 · Admin app, part 1

⏳ 0 of 7 completed · all admin screens need designs

- [ ] **Admin app set-up**: the staff app, with the same brand, security and automated checks as the patient app. · ⏳ Not Started · High
- [ ] **Staff sign-in**: password plus an emailed code, "trust this browser", locked accounts and password reset. Needs designs. · ⏳ Not Started · High
- [ ] **Accept an invitation and set up an account**: new team members join from their invitation email. Needs designs. · ⏳ Not Started · High
- [ ] **Team and roles**: members, invitations, access requests, changing roles, suspending or removing access, and role permissions. Needs designs. · ⏳ Not Started · High
- [ ] **Admin overview**: the admin home screen. Needs designs. · ⏳ Not Started · Medium
- [ ] **Calendar and availability**: Dr. Dieter's calendar, working hours, booking rules, locked dates, pausing bookings and Google Calendar sync. Needs designs. · ⏳ Not Started · High
- [ ] **Consultations list and "Schedule a call"**: every consultation by day, filters, payment reminders, and booking a call for a patient. Needs designs. · ⏳ Not Started · High

### Week 11 · 1–7 Feb 2027 · Admin app, part 2, and pending connections

⏳ 0 of 14 completed · ⛔ 8 blocked

- [ ] **Consultation details before the call**: the patient's answers and a brief for Dr. Dieter. Needs designs. · ⏳ Not Started · High
- [ ] **Dr. Dieter's side of the video call**: lobby, letting the patient in, the in-call patient panel, questions, recommendations, running late and ending the visit. Waiting on: approval of the video-call service (section 8). · ⛔ Blocked · High
- [ ] **Report review and publishing**: transcript, AI draft, editing, and publishing the report to the patient. Needs designs. · ⏳ Not Started · High
- [ ] **12-week program management**: groups, program content, class schedule, assignment reviews, quiz results, enrolments and the waitlist. Needs designs. · ⏳ Not Started · High
- [ ] **Video and course management**: upload, publish and order videos and courses, and give patients access. Needs designs. · ⏳ Not Started · Medium
- [ ] **Contact messages inbox**: messages sent through the website's contact form. Needs designs. · ⏳ Not Started · Medium
- [ ] **Routine questions settings**: Dr. Dieter edits the questions patients answer before a call. Needs designs. · ⏳ Not Started · Medium
- [ ] **Connect the "To do" list and "Add to my plan"**: Waiting on: the backend for habits and to-dos. · ⛔ Blocked · Medium
- [ ] **Connect tests and results**: Waiting on: the backend for lab results. · ⛔ Blocked · Medium
- [ ] **Connect consultation ratings and reviews**: Waiting on: the backend for ratings. · ⛔ Blocked · Medium
- [ ] **Connect the weight journey**: Waiting on: the backend for weight entries. · ⛔ Blocked · Medium
- [ ] **Connect messages**: Waiting on: the backend for patient messaging. · ⛔ Blocked · Medium
- [ ] **Connect website prices, start dates and courses to the live catalogue**: they're currently typed into the website. Waiting on: the backend catalogue. · ⛔ Blocked · Medium
- [ ] **Apple sign-in**: "Continue with Apple" on sign-up and log-in. Waiting on: Apple set-up on the backend. · ⛔ Blocked · Low

### Week 12 · 8–14 Feb 2027 · Testing, final revisions and handover

⏳ 0 of 7 completed

- [ ] **Cross-browser testing**: Chrome, Safari, Firefox and Edge, with any issues fixed. · ⏳ Not Started · High
- [ ] **Real-device testing**: iPhone, Android phone and tablet, with any issues fixed. · ⏳ Not Started · High
- [ ] **Accessibility audit and fixes**: checked against the WCAG AA standard (keyboard use, screen readers, contrast). · ⏳ Not Started · High
- [ ] **Performance pass**: pages load quickly, including on mobile connections. · ⏳ Not Started · Medium
- [ ] **Automated tests for the dashboard and admin journeys**: the main journeys are clicked through automatically on every change. · ⏳ Not Started · High
- [ ] **Final revision round**: the last agreed round of client feedback (see section 6). · ⏳ Not Started · High
- [ ] **Handover**: documentation and a walkthrough of both apps. · ⏳ Not Started · High

---

## 6. Revision and timeline policy

> [!IMPORTANT]
> **Revision Policy:** The three-month timeline represents the planned development schedule
> based on the currently agreed scope of work. Client-requested revisions, design changes,
> additional feature requests, and repeated feedback cycles may require additional implementation
> and testing time. The more revision rounds required, the more development time will be
> consumed, and this may affect the projected completion date. Tasks will be updated accordingly
> to reflect changes in scope and progress.

In practice:

- **Reasonable revisions are part of the process.** Feedback on delivered work is expected and
  welcome. The website has already gone through three rounds.
- **Repeated revision cycles take time.** Each round of changes to the same screens uses time
  planned for the remaining work.
- **New features or significant changes need a timeline adjustment.** Anything outside the agreed
  scope is logged in [section 7](#7-change-requests) with its effect on the timeline before work
  starts.
- **Changes are reported openly.** If anything affects delivery, this roadmap is updated and the
  change is explained, never hidden.
- **Delays in section 8 items move dependent tasks.** If designs, content, approvals or backend
  features arrive late, the tasks that need them move, and this roadmap shows it.

---

## 7. Change requests

New requests outside the agreed scope are recorded here, separately from the original
commitments, with their effect on the timeline.

| Date | Request  | Effect on the timeline | Status |
| ---- | -------- | ---------------------- | ------ |
| —    | None yet |                        |        |

---

## 8. Dependencies and outstanding client requirements

These items come from outside the development work. Tasks that need them are marked in the
weekly breakdown, and their dates move if the items arrive late.

### From the client: content

- [ ] **Real contact details**: email addresses, phone number and address for the contact page, privacy policy and terms (placeholders are shown now).
- [ ] **Social media links** for the footer icons (shown, but not linked yet).
- [ ] **Approve the draft FAQ answers**: home page questions 2–4 and 12-week program page questions 2–5.
- [ ] **Confirm the cookie wording** in the privacy policy.
- [ ] **Confirm the 12-week group size**: both 12 and 15 places appear in the designs and copy.
- [ ] **Photos of the three reviewers** on the home page.
- [ ] **Higher-resolution photos** for the "six drivers" section (for sharp images on high-resolution screens).
- [ ] **Wording for the "logged out" and "password updated" messages** (the designs don't include them).
- [ ] **Tell us when Unicity changes its products or prices**, so the products page stays accurate.

### From the designer

- [ ] **12-week program dashboard designs**: needed by Week 7 (4 January), as the first group starts on 11 January.
- [ ] **Learn, course page and course player designs**: needed by Week 8.
- [ ] **Admin app designs**: needed by Week 9.
- [ ] **Illustration files** for the assessment and booking screens (megaphone, 3D calendar, heart, confetti). Simple placeholders are used until they arrive.
- [ ] **Answers to the open design questions** (list shared separately).

### From the backend team

- [ ] Weight journey (logging and history)
- [ ] Patient messaging
- [ ] Consultation ratings and reviews
- [ ] "Add to my plan", habits and the daily to-do list
- [ ] Lab test results
- [ ] Catalogue of prices, start dates and courses for the website
- [ ] A way to resend the booking confirmation email
- [ ] Google sign-in configuration (account ID and approved website addresses)
- [ ] Apple sign-in configuration

### Approvals

- [ ] **Approval to use the video-call service (Daily.co)** for consultations and live classes: needed by Week 7 (4 January).

### To confirm (supported by the backend, but no screens designed yet)

- [ ] **Notification centre**: the list behind the bell icon in the portal header.
- [ ] **Pre-visit questionnaire**: Dr. Dieter's routine questions, answered before a consultation.
- [ ] **Changing email address or mobile number** from profile settings.

---

## 9. Final delivery checklist

- [ ] All agreed screens built, matching the designs on desktop and mobile
- [ ] Every screen connected to the live backend (or the remaining gaps agreed in writing)
- [ ] Automated quality checks and tests passing
- [ ] Cross-browser, device and accessibility testing signed off
- [ ] All client content in place (no placeholders)
- [ ] Final revision round closed
- [ ] Documentation and walkthrough delivered
- [ ] Source code handed over
- [ ] Client sign-off
