# Syncing products, prices and stock into a merchant's Shopify store

![How the Shopify sync works](img/shopify-sync.svg)

I would build this as a Shopify app with a background worker. For each shop it reads the products from Shopify with the GraphQL Admin API, compares them with the central system, and sends only what is different.

There are three ways for the changes to reach us, and which one we use depends on the business.

**Webhook.** The central system calls us when something changes, such as a sale in a shop, so Shopify is updated within seconds. This is the best fit for stock.

**Scheduled pull.** A cron job asks the central system every few minutes what changed. It is simpler and very reliable, with a small delay.

**File upload.** If the central system has no API, the merchant uploads a file (CSV) themselves.

To choose, we ask how fresh stock needs to be and what the central system can do. I have already built a stock sync before, for Shamy Stores.

To avoid overwriting the merchant's changes, we skip a product if it has the tag `no-sync` in Shopify, or if the central system marks it as not to be synced. We pick one of the two with the client.

On the Shopify side, new products go in with `productSet`, prices are updated with `productVariantsBulkUpdate`, and stock with `inventorySetQuantities`. The first import of a big catalogue uses a bulk operation. For stock we send the quantity we expect to find, so Shopify refuses the update if a sale changed it in the meantime. Shopify limits the API by query cost, so we send small batches, watch how much budget is left, and wait and retry if we are throttled.
