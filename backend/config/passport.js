import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import crypto from 'crypto';
import User from '../models/users/UserModel.js';

export default function setupPassport() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(null, false, { message: 'No email found in Google profile' });

          let user = await User.findOne({ email });

          if (!user) {
            const randomPassword = crypto.randomBytes(20).toString('hex');
            user = await User.create({
              firstName: profile.name?.givenName || 'Google',
              lastName: profile.name?.familyName || 'User',
              email,
              password: randomPassword,
              isActive: true,
              // Google has already verified ownership of the email address.
              emailVerified: true,
            });
          } else if (!user.emailVerified) {
            // An existing account signing in through Google is now verified too.
            user.emailVerified = true;
            await user.save();
          }

          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}