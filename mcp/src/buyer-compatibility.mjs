// Public integration requirements only. No keys, wallet discovery, or payment action.
export const MANIFEST_BUYER_REQUIREMENTS=Object.freeze({
 scope:'manifest_kit_x402_new_purchase_only',
 excludes:'Stripe MPP card checkout and recovery-only reads do not require these new-purchase capabilities.',
 generic_x402_client_sufficient:false,
 generic_mcp_client_sufficient:false,
 explicit_purchase_approval_required:true,
 authorized_base_usdc_signer_required:true,
 durable_private_recovery_required:true,
 durable_submission_marker_required:true,
 recovery_key_header:'X-Lumen-Recovery-Key',
 recovery_key_format:'256 random bits encoded as 64 lowercase hexadecimal characters',
 recovery_key_location:'Trusted host private durable storage; transport header only, never tool arguments, model context, URLs or logs.',
 mcp_transport:'Streamable HTTP; stateless JSON',
 mcp_payment_metadata:'params._meta["x402/payment"]',
 direct_http_endpoint:'https://lumenhouse.xyz/api/wares/agent-delivery-manifest-kit-v1/purchase',
 direct_http_payment_header:'PAYMENT-SIGNATURE',
 mcp_payment_header_forbidden:'PAYMENT-SIGNATURE',
 maximum_signed_submissions_per_intent:1,
 recovery_instruction:'After submission or uncertainty, restore the original private capability and use recovery-only reads. Never create a new intent, key, signature or payment to recover.',
 guide_url:'https://lumenhouse.xyz/wares/agent-delivery-manifest-kit-v1/agent-guide.md',
 real_wallet_tested:false
});
export const MISSING_CAPABILITY_GUIDANCE='A trusted host must supply the privately saved recovery capability in X-Lumen-Recovery-Key, not in tool arguments. For an existing or uncertain purchase, restore the original capability and use recovery only. Never create a replacement key or payment to recover. For a new, unsubmitted intent, configure approval, an authorized signer and durable private storage before any payment attempt. A generic MCP or x402 client is insufficient.';
