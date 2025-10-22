# App Flow Document

## Onboarding and Sign-In/Sign-Up

When a brand-new user arrives at the application, they land on a simple welcome page that invites them to either create a new account or sign in with an existing one. The welcome page features a clear call to action with two buttons labeled “Sign Up” and “Sign In.” If the user clicks “Sign Up,” they are taken to the registration page, where they provide their email address and choose a password. The form offers inline feedback on password strength and email format. After submitting valid information, the user receives a confirmation and is redirected straight into the application. If the user already has an account, they click “Sign In” instead and are presented with an email-and-password form. This form also offers instant client-side validation for missing fields. Below the sign-in form, there is a link labeled “Forgot Password.” Clicking that link opens a page where the user enters their email address to request a password reset. The system sends a secure token to the user’s email. When the user clicks the link in the email, they arrive at a reset-password page. On that page they enter and confirm a new password, and once it succeeds the user is redirected to the sign-in page. At any time after signing in, the user can click a “Sign Out” link in the header to end their session and return to the welcome page. Password recovery, sign-up, and sign-in all flow through dedicated API endpoints that handle form validation, user lookup, token generation, and session creation.

## Main Dashboard or Home Page

Once the user successfully signs in, they land on the dashboard, which serves as the application’s central hub. The top of the screen is a fixed header displaying the app’s logo, a theme toggle, and a user avatar menu. On the left side of the screen is a vertical navigation panel that allows access to key sections: Profile, Matches, Messages, Settings, and Sign Out. The main content area initially shows the swiping interface, with a stack of profile cards the user can swipe left or right. Each card displays a name, photo, age, and brief bio. At the bottom of the card stack, there are controls for like, dislike, and super like. The overall layout is clean and responsive, ensuring users can focus on the swiping action. From the dashboard, users can click any navigation link or interact with the cards to move to other parts of the app.

## Detailed Feature Flows and Page Transitions

### Profile Creation and Editing Flow

When a user clicks the “Profile” link in the sidebar, they arrive at a profile page that displays their existing information or empty fields if they have never completed their profile. On this page, they can upload multiple photos, enter their name, age, location, and a short bio. Each time they change a field or add a photo, they click “Save Profile,” which sends their data to the profile API route. If the save succeeds, they see a confirmation toast and remain on the same page with updated details. After filling out their information, they can return to the dashboard and see their profile card appear in the stack for others to swipe on.

### Swiping and Matching Flow

The default dashboard view is the swiping screen. The app fetches a queue of potential matches via an API call when the user lands here. As the user swipes left or right, each action triggers an API request recording the swipe choice. If the user swipes right, the system checks immediately for a mutual swipe. When a mutual match is detected, the user sees an on-screen notification and a small badge appears on the “Matches” link in the sidebar. The user can continue swiping or click the “Matches” link to see a list of their active matches.

### Matches and Chat Flow

Clicking the “Matches” link brings the user to a page listing all mutual connections. Each match entry shows the matched user’s name and photo. When the user clicks on a specific match, they are taken to a conversation view that shows the message history. At the bottom of this chat screen is a text input and send button. Every message is sent to a messaging API endpoint and appears instantly in the chat window. Real-time updates can be enabled later through WebSockets or a service like Pusher, but the current implementation requires refreshing the conversation or revisiting the page to see new messages.

### Sign Out Flow

At any point, the user can click their avatar in the header and choose “Sign Out.” This triggers a logout API call that clears the user’s session on the server. Upon success, the user is redirected back to the welcome page and must sign in again to reenter the app.

## Settings and Account Management

From the sidebar, clicking “Settings” opens a page where users can update their email address, change their password, and configure notification preferences. The notification section lets users toggle email alerts for new matches and incoming messages. If the user changes their password here, they must enter their current password for verification, then provide and confirm the new one. Successful changes show a confirmation message. The settings page also offers an option to delete the account, which prompts the user for confirmation before calling a delete-account API endpoint. Once the account is deleted, the user is signed out and returned to the welcome page.

## Error States and Alternate Paths

If a user attempts to sign in with incorrect credentials, the sign-in form displays a clear error message reading “Invalid email or password.” If a user submits a registration form with an already-used email, the sign-up page shows a message indicating the email is taken. During profile saving or swiping, network failures trigger an on-screen alert: “Unable to reach server. Please check your connection and try again.” When a user’s session expires and they attempt to access the dashboard or messages page, the middleware automatically redirects them to the sign-in page with a note that the session has expired. For any undefined route, the app shows a friendly 404 page with a link back to the dashboard or welcome page, depending on whether the user is signed in.

## Conclusion and Overall App Journey

A user’s journey begins with landing on the welcome page, choosing to sign up or sign in, and completing the account creation flow. After authentication, they arrive on the dashboard where they build their profile, start swiping through potential matches, and engage in conversations with mutual likes. They can manage their personal details and preferences in settings, recover a lost password through the forgot-password and reset-password pages, and gracefully handle any errors or session expirations. This seamless sequence of pages—from onboarding to daily use—ensures that the user always knows where they are in the application and how to move to the next step.