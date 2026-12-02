const express = require("express");
const cors = require("cors");
// Replace with your real Stripe Secret Key from dashboard.stripe.com
const stripe = require("stripe")("sk_test_YOUR_STRIPE_SECRET_KEY");

const app = express();
app.use(cors());
app.use(express.json());

// Server-side price catalog so users cannot tamper with prices
const PACKS = {
    pack_50: { name: "50 Game Coins", priceInCents: 99, coins: 50 },
    pack_300: { name: "300 Game Coins", priceInCents: 499, coins: 300 }
};

app.post("/create-checkout-session", async (req, res) => {
    const pack = PACKS[req.body.packId];
    if (!pack) return res.status(400).json({ error: "Invalid coin pack" });

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [{
            price_data: {
                currency: "usd",
                product_data: { name: pack.name },
                unit_amount: pack.priceInCents,
            },
            quantity: 1,
        }],
        mode: "payment",
        // Replace with your actual frontend URL (e.g., Live Server port 5500)
        success_url: `http://127.0.0.1:5500/index.html?payment=success&coins=${pack.coins}`,
        cancel_url: `http://127.0.0.1:5500/index.html?payment=canceled`,
    });

    res.json({ id: session.id });
});

app.listen(3000, () => console.log("Payment server running on port 3000"));