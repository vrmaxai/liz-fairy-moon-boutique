/* =====================================================================
   ROOT LAYOUT — Liz Fairy Moon Boutique (Sultan Bathery, Wayanad, Kerala)
   Bridal Couture · Party Wear · Baptism & Holy Communion · Newborn Onam
   ===================================================================== */

export const metadata = {
  title: "Liz Fairy Moon Boutique | AI Review Generator",
  description:
    "Share your experience with Liz Fairy Moon Boutique in Sultan Bathery, Wayanad, Kerala — custom bridal wedding gowns, party wear, Baptism & Holy Communion dresses, newborn Onam collections, kids' wear and bridal nail art since 2010.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#faf7fc",
        }}
      >
        {children}
      </body>
    </html>
  );
}
