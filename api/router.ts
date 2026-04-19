import { authRouter } from "./auth-router";
import { localAuthRouter } from "./local-auth-router";
import { packageRouter } from "./package-router";
import { orderRouter } from "./order-router";
import { creditRouter } from "./credit-router";
import { bannerRouter } from "./banner-router";
import { settingsRouter } from "./settings-router";
import { userRouter } from "./user-router";
import { analyticsRouter } from "./analytics-router";
import { discountCouponRouter } from "./discount-coupon-router";
import { paymentMethodRouter } from "./payment-method-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  package: packageRouter,
  order: orderRouter,
  credit: creditRouter,
  banner: bannerRouter,
  settings: settingsRouter,
  user: userRouter,
  analytics: analyticsRouter,
  discountCoupon: discountCouponRouter,
  paymentMethod: paymentMethodRouter,
});

export type AppRouter = typeof appRouter;
