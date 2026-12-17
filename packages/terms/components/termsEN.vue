<script setup lang="ts">
import PrivacyPolicyLink from './PrivacyPolicyLink.vue'

const props = defineProps<{
  customNav?: boolean
}>()
const emit = defineEmits<{
  nav: [string]
}>()
</script>

<template>
  <div class="page-container">
    <h1 class="main-heading">
      Terms of Service
    </h1>
    <p class="paragraph">
      Welcome to Valuescan. Please read these Terms of Service ("Terms", "Terms of Service") carefully before using the valuescan.ai website("Site"),
      mobile application, and services (collectively, the "Service") operated by Valuescan ("us", "we", or "our").
    </p>

    <h2 id="acceptance" class="title">
      1. Acceptance of Terms
    </h2>
    <p class="paragraph">
      By accessing or using the Service in any way, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not
      access the Service. When you register as our user or use the services provided by us, it shall be deemed that you have fully understood and
      completely accepted all the terms of this agreement, including any modifications we may make to the terms of this service at any time.
    </p>

    <h2 id="service-description" class="title">
      2. Description of Service
    </h2>
    <p class="paragraph">
      Valuescan is a data-driven comprehensive data service platform covering a wide range of data and services including but not limited to:
    </p>

    <p class="paragraph">
      2.1 Public blockchain data: Including quantity of tokens held, transactions, holders, etc.;
    </p>
    <p class="paragraph">
      2.2 Exchange data: Such as Futures Funding Accumulation, spot Funding Accumulation;
    </p>
    <p class="paragraph">
      2.3 Cryptocurrency market data: Including Change Rate, trading volume;
    </p>
    <p class="paragraph">
      2.4 Additional Cryptocurrency-Related Data.
    </p>

    <h2 id="user-accounts" class="title">
      3. User Accounts
    </h2>
    <p class="paragraph">
      3.1 To use certain features of the Service, you must register for an account. You should be at least eighteen (18) years old or the legal age of
      majority in your jurisdiction. You agree to provide true, accurate, current, and complete information during the registration process and to
      update such information to keep it accurate, current, and complete.
    </p>

    <p class="paragraph">
      3.2 You agree not to disclose your account information to any third party. You should not lend, transfer, or sell your account or account
      information to another party, nor should you use other users' account without their written consent.
    </p>

    <p class="paragraph">
      3.3 You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password.
      You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account. Any use of your account is
      considered your responsibility, whether or not you have authorized such use, and you should be responsible for any losses caused thereby.
    </p>

    <p class="paragraph">
      3.4 Access or use of our Services may be restricted in certain jurisdictions due to legal or regulatory reasons. Our Services are not intended
      for use where such use would violate applicable laws or subject us to any registration or licensing requirement. We reserve the right to
      restrict or prevent access to our Services in any jurisdiction at our sole discretion.
    </p>
    <p class="paragraph">
      We may limit, suspend, or terminate your access to the Services or your account if we reasonably believe you have violated these Terms,
      applicable laws, or for security reasons. When practicable, we will notify you of such actions.
    </p>

    <p class="paragraph">
      3.5 We may contact you from time to time through email address or other contact details you provide. You will not be able to opt out of such
      communications and it should be your responsibility to keep your contact details accurate, current and complete. If you miss any communications
      due to inaccurate, outdated or incomplete contact details, we shall not be responsible for any loss or damage caused by your missing
      communications.
    </p>

    <h2 id="user-data-privacy" class="title">
      4. User Data and Privacy
    </h2>
    <p class="paragraph">
      4.1 Our Privacy Policy, available at
      <template v-if="customNav">
        <a class="link color-text-brand-1 cursor-pointer" @click="emit('nav', 'privacy')">
          [link to privacy policy]
        </a>
      </template>
      <template v-else>
        <PrivacyPolicyLink type="privacy">
          [link to privacy policy]
        </PrivacyPolicyLink>
      </template>
      , explains how we collect, use, and disclose information about you. By registering an account on our website or mobile application, or using our
      Services, you agree to the collection, use, and disclosure of your information as described in our Privacy Policy. You can view the complete
      Privacy Policy content on our website or mobile application at any time. We recommend that you check it frequently to understand the updates and
      changes of the policy.
    </p>

    <p class="paragraph">
      4.2 You authorize Valuescan to connect to your designated wallet or email address in order to register an account. We will only record this
      information as described in our Privacy Policy and use it to provide the service.
    </p>

    <p class="paragraph">
      4.3 We comply with applicable data protection laws, including but not limited to the General Data Protection Regulation (GDPR) and Personal Data
      (Privacy) Ordinance, (PDPO).
    </p>

    <h2 id="subscription-payment" class="title">
      5. Subscription and Payments
    </h2>
    <p class="paragraph">
      5.1 Valuescan offers paid features through various subscription plans, including but not limited to:
    </p>

    <ul class="ml-50px">
      <li>Monthly subscription</li>
      <li>Quarterly subscription</li>
      <li>Annual subscription</li>
    </ul>

    <p class="paragraph">
      5.2 By selecting a paid subscription, you agree to pay the subscription fees as described at the time of your selection.
    </p>
    <p class="paragraph">
      5.3 If there is a free trial period, at the end of the free trial period, we will automatically charge you based on the detailed information you
      provided at the beginning of the trial, using the payment method you have chosen.
    </p>
    <p class="paragraph">
      5.4 You may terminate your account at any time in accordance with our prescribed procedures. However, you remain responsible for any activity
      conducted prior to termination. There will be no refunds for termination.
    </p>

    <h2 id="user-invite" class="title">
      6. User Referral Program Policies and Terms
    </h2>
    <p class="paragraph">
      6.1. Valuescan may from time to time formulate and implement independent "User Referral Program Policies and Terms" (hereinafter referred to as the "Referral Policy") to govern programs that provide rewards, commissions, or similar incentives to users.
    </p>
    <p class="paragraph">
      6.2. The Referral Policy shall constitute an integral part of these Service Terms. By using the Services, you agree to be bound by the Referral Policy in effect at that time.
    </p>
    <p class="paragraph">
      6.3. Your continued use of the Services constitutes your acknowledgment that you have read, understood, and accepted this update to these Service Terms, and you agree to be bound by the Referral Policy. The Referral Policy may be amended separately.
    </p>
    <p class="paragraph">
      6.4. You can view the full text of the currently effective Referral Policy via
      <template v-if="customNav">
        <a class="link color-text-brand-1 cursor-pointer" @click="emit('nav', 'invite')">
          [Invitation Policy]
        </a>
      </template>
      <template v-else>
        <PrivacyPolicyLink type="invite">
          [Invitation Policy]
        </PrivacyPolicyLink>
      </template>
    </p>

    <h2 id="user-conduct" class="title">
      7. User Conduct
    </h2>
    <p class="paragraph">
      7.1 You agree not to use the Service: For any unlawful purpose or to solicit the performance of any illegal activity; To conduct or promote
      money laundering activities; To engage in any fraudulent activities; In any way that violates these Terms or any applicable laws and
      regulations.
    </p>

    <p class="paragraph">
      7.2 You agree not to:
    </p>
    <p class="paragraph">
      (i) use or introduce any automated data collection or extraction methods, or improperly access, acquire, monitor or copy any content of the
      Service;
    </p>
    <p class="paragraph">
      (ii) take any action that interferes with, damages or creates an undue burden on the Service or any server or network connected to the Service,
      or otherwise negatively affects the quality or functionality of the Service;
    </p>
    <p class="paragraph">
      (iii) introduce viruses, Trojans or other malware to our website or platform, or restrict, inhibit or interfere with any other user's use of the
      Service, or breach, bypass or circumvent any security measures designed to restrict or prevent access to our platform or Service;
    </p>
    <p class="paragraph">
      (iv) attempt to gain unauthorized access to the Service or any computer system or network, including but not limited to, through hacking,
      unauthorized use of another user's password or any other means;
    </p>
    <p class="paragraph">
      (v) use our or any third party's trademarks, logos, names or marks displayed on our website or platform.
    </p>

    <p class="paragraph">
      7.3 Should you (whether directly by yourself or indirectly via your request to us) upload, post, publish, or transmit any information on or via
      our Site, or you communicate with any other users of our Site, you agree to be fully responsible for all such posts and communications.
      Accordingly, you undertake to only use the Service in a legal and considerate manner, not to misuse or abuse the Site or its other users,
      including but not limited to not causing any defamation, harassment, sedition, collecting data of other users for your own purposes, and
      introducing virus, trojans or hacks. You retain your ownership of the above content, but you agree to grant us a worldwide, royalty-free,
      irrevocable license to use, reproduce, distribute, publish and transmit such content by any means.
    </p>
    <p class="paragraph">
      We shall be fully entitled to suspend or ban your account, and/or remove your information without any prior notice or liability to you.
      Nonetheless, you agree that inappropriate content posted by third parties is the sole responsibility of the poster. We may not screen or review
      such content in advance and expressly disclaim any responsibility for that.
    </p>

    <h2 id="intellectual-property" class="title">
      8. Intellectual Property
    </h2>
    <p class="paragraph">
      8.1 The Service and its original content, features, and functionality are and will remain the exclusive property of Valuescan and its licensors.
    </p>

    <p class="paragraph">
      8.2 Users may not copy, download, store, transmit, modify, create derivative works from, distribute, sell, license or otherwise misuse our
      Services and contents, in whole or in part, in any manner inconsistent with these Terms without the express written permission of Valuescan, its
      third-party providers and other respective owners, if any.
    </p>

    <p class="paragraph">
      8.3 You may republish some or part of the content of our Site as screenshots or screen captures without any modification thereto (individually
      and collectively, the “ScreenCaptures”), and/or place one or more links to the Website (individually and collectively, the “Link”) on your own
      non-commercial website, blog or other platform (individually and collectively, “Your Platform”), provided that:
    </p>
    <p class="paragraph">
      (i) Any Link shall be titled only as Link to “valuescan.ai”.
    </p>
    <p class="paragraph">
      (ii) Any ScreenCaptures shall be duly attributed with the phrase “Screenshot from valuescan.ai” and ensure the integrity of the content.
    </p>
    <p class="paragraph">
      (iii) No ScreenCaptures shall contain third party information or sensitive content.
    </p>

    <p class="paragraph">
      Your Platform shall not contain any content that is unlawful, threatening, scandalous, seditious, abusive, libelous, defamatory or otherwise
      inappropriate to the image of Valuescan (as may be determined by our Company in our sole discretion). You should not express or imply that you
      or any other third party has an unauthorized partnership with Valuescan, and you are prohibited from making any misleading statements. You agree
      that we retains full rights to revoke our consent granted herein to permit your Link or ScreenCaptures at any time in our sole discretion
      without any prior notice or liability to you. Upon our notification to you that you may no longer provide a Link or ScreenCaptures on Your
      Platform, you undertake to promptly (in no event later than two days after our notice to you) remove all such Link or ScreenCaptures from Your
      Platform.
    </p>

    <h2 id="disclaimer-indemnity" class="title">
      9. Disclaimer and Indemnity
    </h2>
    <p class="paragraph">
      8.1 The information provided on our Site is for reference only and should not be construed as any currency, security or other type of financial
      instrument offered by us, nor does it constitute investment advice, financial advice, trading advice, or any other sort of advice and you should
      not treat any of the Site's content as such. Valuescan does not express any definitive opinion on the expected value of any currency, security
      or other financial interest, and does not recommend that any cryptocurrency should be bought, sold, or held by you. We will not be liable for
      any losses you suffer from such transactions made with reference to the information on this Site. Without Valuescan's prior express written
      consent, you agree not to use the Service or information we provide for any commercial purpose. Do conduct your own due diligence and consult
      your financial advisor before making any investment decisions.
    </p>

    <p class="paragraph">
      9.2 All information provided by Valuescan is provided as is without warranty of any kind. Valuescan does not guarantee the accuracy,
      completeness, timeliness, security, availability, integrity or any other aspect of the Service or any information provided. YOUR USE OF OUR
      SITE, OUR SITE SERVICES, AND OUR UPDATES, AS WELL AS YOUR VIEWING, DOWNLOADING OF CONTENT (INCLUDING BUT NOT LIMITED TO APIs SUCH AS THE
      VALUESCAN VIDEOS ON X AND VALUESCAN API), IS AT YOUR OWN DISCRETION AND RISK. WE MAKE NO CLAIMS, REPRESENTATIONS, WARRANTIES (EXPRESS OR
      IMPLIED) OR PROMISES ABOUT THE QUALITY, ACCURACY, UPDATENESS, NON-OMISSIONS, CONTINUED ACCESSIBILITY, CLARITY, RESOLUTION, NON-INTERRUPTEDNESS,
      SPEED, FITNESS FOR A PARTICULAR PURPOSE (EVEN IF WE HAVE BEEN INFORMED IN ADVANCE OF SUCH PURPOSE), CORRECTNESS OF FINANCIAL DATA AND TRADING
      VOLUME, TRADING RETURNS, ACCURACY OF TOKEN SWAPS, SECURITY OF TRANSACTIONS, PROJECTED INVESTMENT/SUBSCRIPTION RETURNS, FAILED ENCRYPTION OR
      FAILURE TO ENCRYPT, DATA CORRUPTION, QUALITY OR QUANTITY OF REDEMPTION REWARDS, THE ACTS OR OMISSIONS OF OTHER USERS OF OUR SITE, OR RELIABILITY
      OF OUR SITE, OUR SITE SERVICES, OUR CONTENT OR OUR UPDATES, INCLUDING BUT NOT LIMITED TO THEIR SAFETY OR SECURITY, FREEDOM FROM COMPUTER
      VIRUSES, WORMS, TROJAN HORSES, AND FULLPROOF SECURITY AGAINST THIRD PARTY HACKERS.
    </p>

    <p class="paragraph">
      9.3 Any credit checks, ratings, litigation history, key personnel reports, or other information that may be provided in our Content in relation
      to any Fundraisers or other third party (whether or not such information is provided by the Fundraisers or other third party ) are based on
      third party websites, service providers and bureaus.
    </p>
    <p class="paragraph">
      We do not monitor or control third-party websites and do not make any representations or promises about third parties, and we are therefore
      unable to warrant or undertake any liability on the reliability, validity and accuracy of such third party information. You agree that under no
      circumstances will we be responsible or liable, directly or indirectly, for any goods, services, information, resources and/or content provided
      by or through any third parties, any transactions or communications between you and third parties, or for any harm, damage or loss caused by
      your use of or reliance on any of the foregoing.
    </p>

    <p class="paragraph">
      9.4 IN NO CIRCUMSTANCES, TO THE FULLEST EXTENT PERMITTED AT LAW, SHALL OUR COMPANY NOR ANY OF ITS SHAREHOLDERS, DIRECTORS, OFFICERS, AGENTS,
      REPRESENTATIVES OR EMPLOYEES BE LIABLE FOR ANY DAMAGES, LOSS, LOSS OF CUSTOMERS, LOST PROFITS, LOST INTEREST PAYMENTS, LOST PRINCIPALS, LOST
      BUSINESS, LOST OPPORTUNITIES, LOSS OF INVESTMENTS, LOST DATA, COST OF SERVICING OR REPAIR OF TABLET, SMART PHONES, MOBILE PHONES, COMPUTER OR
      OTHER EQUIPMENT, SPECIAL DAMAGES, INDIRECT OR CONSEQUENTIAL LOSS OR DAMAGES, HOWSOEVER ARISING OR SUFFERED AS A RESULT OF ANY USE (OR INABILITY
      TO USE) OF OUR SITE OR OUR UPDATES OR CONTENT OR SITE SERVICES OR OUR SERVICES OR OUR PRODUCTS, OR OUR COMPANY’S BREACH OF ANY PROVISION HEREIN
      THIS WEBSITE TERMS OF USE OR OTHER PROVISIONS OF THE AGREEMENT, OR MISREPRESENTATION OR NEGLIGENCE OR FRAUD BY ANY FUNDRAISERS, WHETHER DUE TO
      VIRUSES OR THIRD PARTY HACKERS OR EMBEDDED MALWARE, OR ANY RELIANCE ON OR USE OF THE INFORMATION, CONTENT, THIRD PARTY LINKS, THE SERVICES OR
      PRODUCTS INTRODUCED OR DESCRIBED HEREIN OUR SITE, OUR SITE SERVICES, OR OUR UPDATES EVEN IF OUR COMPANY HAS BEEN ADVISED OF SUCH USE OR RELIANCE
      IN ADVANCE.
    </p>

    <p class="paragraph">
      9.5 We reserve the right to report any activity, data or person to the following and to cooperate in any necessary manner: (i) law enforcement
      agencies; (ii) financial regulators; (iii) Internet service providers, network or computing facility managers; and (iv) third-party service
      providers. You acknowledge and accept that such reporting or cooperation may include, but is not limited to, providing information related to
      you and/or your use of the Services, such as your email address, IP address or other personal information. In addition, we may disclose any
      information we deem necessary to comply with applicable laws, regulations, subpoenas or other legal process or governmental or regulatory
      requests.
    </p>

    <p class="paragraph">
      9.6 Except to the extent prohibited by applicable law, you will indemnify, defend and hold us and our shareholders, directors, officers,
      employees, partners, consultants, contractors, service providers, agents, affiliates, successors and assigns harmless from and against any third
      party suits, actions, proceedings and claims, whether threatened or actual, and from all losses, liabilities, damages, judgments, costs and
      expenses (including reasonable legal fees) arising out of or relating to: (i) your use of and access to the Service; (ii) your breach of any of
      these Terms; (iii) your violation of any applicable laws or regulations; (iv) any claim that any information you provide to us infringes upon,
      misappropriates or otherwise infringes upon the rights of any third party; or (v) any dispute between you and any third party in connection with
      the Service. We reserve the right, at our own expense, to assume the exclusive defense of any matter subject to indemnification by you; in such
      event, you agree to fully cooperate with us in asserting any available defenses.
    </p>

    <h2 id="termination" class="title">
      10. Termination
    </h2>
    <p class="paragraph">
      We may modify, terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, including
      without limitation if you breach the Terms.
    </p>

    <h2 id="limitation-of-liability" class="title">
      11. Limitation of Liability
    </h2>
    <p class="paragraph">
      In no event shall Valuescan, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental,
      special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses,
      resulting from your access to or use of or inability to access or use the Service.
    </p>

    <h2 id="changes-to-terms" class="title">
      12. Changes to Terms
    </h2>
    <p class="paragraph">
      PLEASE NOTE THAT THESE TERMS ARE SUBJECT TO CHANGE BY VALUESCAN IN ITS SOLE DISCRETION AT ANY TIME. ValueScan reserves the right to amend these Terms at any time based on market operations and changes. Such modifications will be implemented by overwriting and updating these Terms, and any changes to this Agreement shall take immediate effect for users of the Services.Your continued use of the Service after any such changes constitutes your acceptance of the new Terms.
      PLEASE REGULARLY CHECK THE WEBSITE TO VIEW THE THEN-CURRENT TERMS.
    </p>

    <h2 id="general-terms" class="title">
      13. General Terms
    </h2>
    <p class="paragraph">
      13.1 These Terms (and any other terms, policies or agreements referenced herein) constitute the entire agreement between you and us in relation
      to your use of the Service, and supersede all prior or contemporaneous communications, whether electronic, oral or written, between you and us
      in relation to the Service.
    </p>
    <p class="paragraph">
      13.2 You agree that no joint venture, agency, partnership or employment relationship exists between you and us as a result of these Terms or use
      of the Service.
    </p>
    <p class="paragraph">
      13.3 In no event shall we be liable for any failure or delay in performance of our obligations arising or caused directly or indirectly by
      forces beyond our control, including but not limited to government regulation, strikes, lockouts, accidents, acts of war or terrorism, civil or
      military unrest, epidemics, or natural disasters, and interruption, loss or failure of utility, communications or computer (software and
      hardware) services.
    </p>
    <p class="paragraph">
      13.4 If any provision of these Terms is determined to be invalid or unenforceable under applicable law, such invalid or unenforceable provision
      shall be deemed superseded by a valid and enforceable provision and shall not affect the validity or enforceability of the remaining provisions.
    </p>
    <p class="paragraph">
      13.5 Any headings or section titles contained in these Terms are for convenience of reference only and shall not affect the meaning or
      interpretation of these Terms.
    </p>

    <h2 id="dispute-resolution" class="title">
      14. Dispute Resolution
    </h2>
    <p class="paragraph">
      14.1 These Terms and any and all claims, disputes or other legal proceedings between you and us, including but not limited to any claims or
      disputes related to or arising from these Terms or your use or access to the Services, shall be governed by and interpreted in accordance with
      the laws of Hong Kong.
    </p>
    <p class="paragraph">
      14.2 You agree that all disputes, controversies or claims between you and us arising out of or related to these Terms shall be irrevocably
      submitted to arbitration by the Hong Kong International Arbitration Centre (HKIAC) in accordance with its Arbitration Rules in the English
      language; the arbitration award shall be final and binding.
    </p>

    <h2 id="contact-us" class="title">
      15. Contact Us
    </h2>
    <p class="paragraph">
      If you have any questions about these Terms, please contact us at
      <a href="mailto:support@Valuescan.io" class="link">support@Valuescan.io</a>
      .
    </p>
    <p class="paragraph">
      By using Valuescan, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
    </p>

    <h2 id="language" class="title">
      16. Language
    </h2>
    <p class="paragraph">
      All communications and notices made or issued pursuant to these Terms must be in the English language. If we provide a translated version of
      this Agreement in Chinese, the English version of this Agreement shall prevail in the event of any conflict.
    </p>
  </div>
</template>

<style lang="scss" scoped>
@import './style.scss';
</style>
