import { env } from 'cloudflare:workers';
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';
import { sendOTPEmail } from './email.js';

export const auth = betterAuth({
	database: env.DB,
	baseURL: env.BETTER_AUTH_URL,
	secret: env.BETTER_AUTH_SECRET,
	trustedOrigins: [env.BETTER_AUTH_URL],
	plugins: [
		emailOTP({
			otpLength: 6,
			expiresIn: 300,
			async sendVerificationOTP({ email, otp, type }) {
				await sendOTPEmail(env, email, otp, type);
			},
		}),
	],
});
