/**
 * Transactional email sending via Cloudflare Email Service.
 */

const SUBJECTS = {
	'sign-in': 'Your Finalize sign-in code',
	'email-verification': 'Verify your Finalize email',
	'forget-password': 'Reset your Finalize password',
};

const MESSAGES = {
	'sign-in': 'Use this code to sign in to Finalize.',
	'email-verification': 'Use this code to verify your email address.',
	'forget-password': 'Use this code to reset your password.',
};

/**
 * Send a one-time passcode email using the `EMAIL` send binding.
 */
export async function sendOTPEmail(env, to, otp, type = 'sign-in') {
	const subject = SUBJECTS[type] || SUBJECTS['sign-in'];
	const message = MESSAGES[type] || MESSAGES['sign-in'];

	await env.EMAIL.send({
		to,
		from: { email: env.EMAIL_FROM || 'noreply@finalize.dev', name: 'Finalize' },
		subject,
		text: `${message}\n\nYour code: ${otp}\n\nThis code expires in 5 minutes. If you didn't request this, you can ignore this email.`,
		html: `
			<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; color: #1B1D1E;">
				<p style="font-size: 16px;">${message}</p>
				<p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #4928FD; margin: 24px 0;">${otp}</p>
				<p style="font-size: 14px; color: #767778;">This code expires in 5 minutes. If you didn't request this, you can safely ignore this email.</p>
			</div>
		`,
	});
}
