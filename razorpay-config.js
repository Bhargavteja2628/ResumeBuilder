// Razorpay config — fill the Key ID to turn ON the Pro checkout button.
// Razorpay Dashboard -> Settings -> API Keys -> Key ID (starts with "rzp_").
// The Key ID is public; the Key SECRET must NEVER go in client code —
// order creation + payment signature verification need a small backend
// (see README "Payments"). While empty, the button shows
// "Payment setup pending" and nothing is charged.
window.RAZORPAY_KEY_ID = "";        // e.g. "rzp_test_xxxxxxxxxxxxxx"
window.RB_PRO_PRICE_PAISE = 9900;   // ₹99.00
