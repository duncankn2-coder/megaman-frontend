import { Metadata } from 'next';
import Link from 'next/link';
import Footer from '../../../components/Footer';

export const metadata: Metadata = {
  title: 'Terms of Use – Smart Systems | MEGAMAN®',
  description:
    'Terms of Use governing subscriptions and usage of the MEGAMAN® Infinite IoT Lighting System and corresponding Application.',
};

export default function SmartLightingTermsOfUsePage() {
  return (
    <div className="bg-[#fcfcfc] text-gray-800 min-h-screen flex flex-col font-sans selection:bg-[#005288] selection:text-white">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-r from-[#003457] to-[#005288] text-white py-14 md:py-16 border-b border-gray-200">
        <div className="container mx-auto px-6 md:px-12 max-w-5xl">
          <div className="flex flex-col gap-4">
            <Link
              href="/light-management/infinite-iot-lighting"
              className="inline-flex items-center gap-2 text-xs uppercase font-mono tracking-wider text-blue-300 hover:text-white transition-colors w-fit group"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Back to Infinite IoT Lighting
            </Link>

            <div className="flex items-center gap-3 mt-2">
              <span className="h-[1px] w-8 bg-blue-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-blue-400 font-mono">
                SMART SYSTEMS • LEGAL &amp; COMPLIANCE
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-light uppercase tracking-wider leading-tight">
              Terms of Use – <span className="font-bold">Smart Systems</span>
            </h1>
            <p className="text-xs font-mono uppercase tracking-widest text-blue-200">
              Updated: May 2022
            </p>
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="bg-gray-100 border-b border-gray-200 py-3 px-6 md:px-12">
        <div className="container mx-auto max-w-5xl">
          <ol className="flex items-center space-x-2 text-sm font-bold uppercase tracking-wider text-gray-500">
            <li>
              <Link href="/" className="hover:text-[#005288] transition-colors">
                Home
              </Link>
            </li>
            <li className="before:content-['/'] before:mr-2 before:text-gray-300">
              <Link href="/light-management/infinite-iot-lighting" className="hover:text-[#005288] transition-colors">
                Infinite IoT Lighting
              </Link>
            </li>
            <li className="before:content-['/'] before:mr-2 before:text-gray-300">
              <span className="text-gray-800 font-bold">Terms of Use</span>
            </li>
          </ol>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 md:px-12 max-w-5xl py-12 md:py-16">
        <article className="bg-white border border-gray-200 shadow-sm p-8 md:p-12 space-y-5 text-sm md:text-base text-gray-700 font-light leading-relaxed">
          <p className="pb-4 border-b border-gray-100">
            This Terms of Use (“Terms”) will apply to all subscriptions for the MEGAMAN<sup>®</sup> Infinite IoT Lighting System and the corresponding Application (“App”). These Terms govern your use of the App and any other related services. By downloading and/or accessing and/or using any part of the App you agree to be bound by the Terms. If you do not wish to be bound by these Terms, you may not access or use the App, and you should exit and uninstall the App immediately.
          </p>

          <p>
            When you create an account with us, you must provide us with information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in the immediate termination of your subscription to the App.
          </p>

          <p>
            You will be required to choose a Username and Password to access the App. You are entirely responsible for safeguarding the password that you use to access the App and for any activities or actions under your password, whether your password is with our App or a third-party service.
          </p>

          <p>
            You agree not to disclose your password to any third party. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.
          </p>

          <p>
            MEGAMAN<sup>®</sup> will not be liable for any losses you may incur as a result of a third party using your password or accessing your account, either with or without your consent.
          </p>

          <p>
            Due to the nature of the internet and the use of centralized processing, any information and/or communication you have submitted in creating your account will most likely result in the transfer of information across international boundaries. By downloading and/or accessing and/or using any part of the App you consent to such transfers. For more information on how your information will be used, please review our{' '}
            <Link href="/products/smart-lighting/privacy-policy" className="text-[#005288] font-medium hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <p>
            When interacting in terms of information provided through the App you represent that you are of sufficient legal age to register your details and that you possess the legal right and ability to create binding obligations for any liability you may incur as a result of the use of this service. You warrant that the information supplied by you in using the App is true and accurate.
          </p>

          <p>
            You may electronically store the content available on the App for your personal, non-commercial use only. Any other use, reproduction, modification, distribution, republication, retransmission, storage or incorporation of any part of the App in any other work, is prohibited without the prior written consent of MEGAMAN<sup>®</sup>.
          </p>

          <p>
            This App and the content and information contained within the App is not intended for distribution to, or use by, any person or entity who has not subscribed to the App. Through your subscription, you will be granted a non-transferrable right to use and access the App for its intended purpose only. You do not acquire any rights or interest in the App apart from the use rights granted to you under your subscription.
          </p>

          <p>
            The developer of the App retains all right, title and interest in and to the Intellectual Property Rights to and in any material or content of the App. This shall include, but not be limited to, copyright, trademarks, patents, as well as App developments, customisations, enhancements and future releases and may not be used or reproduced without the written permission of MEGAMAN<sup>®</sup>.
          </p>

          <p>
            You are prohibited from exploiting the App commercially; you may not licence, lease, rent, assign, transfer, sell or subject the App to any other form of commercial exploitation.
          </p>

          <p>
            You are further prohibited from reverse engineering, decompiling, decoding, decrypting, disassembling, or in any way deriving source code from the App.
          </p>

          <p>
            We may act on any instruction or communication, whether made by e-mail or otherwise, if we believe, in good faith, that it has been given or sent by you or on your behalf. There may be delays in executing any instructions that you send to us via e-mail or otherwise, for example, we may receive your e-mail outside of normal business hours, in which case we will only act thereon as soon as may be practicable on the next business day.
          </p>

          <p>
            Any comments or materials sent to MEGAMAN<sup>®</sup>, including feedback data, such as questions, comments, suggestions or the content of any such documents, shall be deemed to be the property of MEGAMAN<sup>®</sup> or otherwise MEGAMAN<sup>®</sup> shall be free to keep, copy, distribute and use them that is consistent and incident to the purpose and the carrying out of the function as expressed or contemplated in this Terms of Use. Communications sent in respect of this App or MEGAMAN<sup>®</sup> through whatever means shall, subject to the{' '}
            <Link href="/products/smart-lighting/privacy-policy" className="text-[#005288] font-medium hover:underline">
              Privacy Policy
            </Link>
            , be non-proprietary. MEGAMAN<sup>®</sup> will be free to use the content of these communications, including but not limited to concepts, idea, inventions and techniques.
          </p>

          <p>
            You shall indemnify, and keep indemnified, MEGAMAN<sup>®</sup> against any loss, liability and cost which MEGAMAN<sup>®</sup> incurs as a result of your use of the App other than in accordance with these Terms except in so far as such loss, liability or cost arises from MEGAMAN<sup>®</sup>’s negligence or breach of these Terms.
          </p>

          <p>
            The App and its content are provided &quot;AS IS&quot;, therefore, all material accessed or downloaded from the App is obtained and used at your own risk. It is your responsibility to use appropriate virus/protective software. We make no warranty that the App will operate uninterrupted or error-free.
          </p>

          <p>
            MEGAMAN<sup>®</sup> shall not be liable for any direct, indirect or consequential loss or damage (including, without limitation, loss of profits, business, anticipated savings, goodwill, use of data) caused by the use and/or reliance on, or the inability to use, the App which results, without limitation, from inaccurate information, omissions, interruptions, suspension, errors, defects, viruses, delays in operation or transmission, or any other failure of performance with respect to the App (unless otherwise provided for by law).
          </p>

          <p>
            All conditions, warranties and representations, expressed or implied by (i) statute, (ii) common law or (iii) otherwise, including, without limitation, conditions, warranties or representations of fitness for a particular purpose or satisfactory quality, are excluded to the fullest extent permissible by law. By subscribing to the App, you acknowledge and accept this disclaimer.
          </p>

          <p>
            Our App may contain links to third party applications and/or websites that are not owned or controlled by MEGAMAN<sup>®</sup>. MEGAMAN<sup>®</sup> cannot accept liability or responsibility for any statements, information, products, services or policies that are accessed or provided to you through any external third party links. Our{' '}
            <Link href="/products/smart-lighting/privacy-policy" className="text-[#005288] font-medium hover:underline">
              Privacy Policy
            </Link>
            , contained herein, pertains to this site only. We advise you to read the privacy statements and Terms of Use of these third party links. These third party links have been provided for convenience and information purposes only and shall not be deemed an endorsement by us of the content thereof. We have no responsibility for the content of such third party links and accept no liability for any losses whatsoever that may be incurred as a result of any linking to such.
          </p>

          <p>
            We may make changes and/or effect upgrades to the App from time to time (including without limitation to its operation, appearance or information made available on them). You will be notified of such changes We will notify you either clearly on the home page of the App or by email that changes/upgrades will be made to the App and when they become effective.
          </p>

          <p>
            MEGAMAN<sup>®</sup> liability for damages under or in connection with these Terms, howsoever arising (including but not limited to, material breach of contract, negligence or tort or the use or inclusion of any document, material, idea, data or other information), shall be limited to the sums payable by you for Paid Subscription during a 1 (one) month period preceding the alleged event giving rise to the liability.
          </p>

          <p>
            We reserve the right to make changes to these Terms. We will notify you either clearly on the home page of the App or by email that changes will be made to the Terms, that the amended Terms may be viewed and when they become effective.
          </p>

          <p>
            Our failure to enforce any of the rights or provisions afforded to us under these Terms will not be considered a waiver of those rights. If any of the provisions of these Terms is held to be invalid or unenforceable by a court, the remaining provisions will remain in effect.
          </p>

          <p>
            These Terms and all matters arising from or connected with them are governed by and construed in accordance with the laws of the United Kingdom. Any disputes between the parties will be submitted to the competent British court.
          </p>

          <p>
            These Terms, including our{' '}
            <Link href="/products/smart-lighting/privacy-policy" className="text-[#005288] font-medium hover:underline">
              Privacy Policy
            </Link>
            , constitute the entire agreement, and supersede any previous agreement relating to the use of the App.
          </p>

          <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-gray-500">
            <span>Updated: May 2022</span>
            <Link href="/products/smart-lighting/privacy-policy" className="text-[#005288] font-bold uppercase tracking-wider hover:underline">
              Read Privacy Policy &rarr;
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
