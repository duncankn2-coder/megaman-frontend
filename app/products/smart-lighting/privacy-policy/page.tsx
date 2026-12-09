import { Metadata } from 'next';
import Link from 'next/link';
import Footer from '../../../components/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy – Smart Systems | MEGAMAN®',
  description:
    'Privacy Policy governing personal data collection, usage, and protection for MEGAMAN® Smart Home Systems and Infinite IoT Lighting Applications.',
};

export default function SmartLightingPrivacyPolicyPage() {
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
              Privacy Policy – <span className="font-bold">Smart Systems</span>
            </h1>
            <p className="text-xs font-mono uppercase tracking-widest text-blue-200">
              Updated: May 2018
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
              <span className="text-gray-800 font-bold">Privacy Policy</span>
            </li>
          </ol>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 md:px-12 max-w-5xl py-12 md:py-16">
        <article className="bg-white border border-gray-200 shadow-sm p-8 md:p-12 space-y-8 text-sm md:text-base text-gray-700 font-light leading-relaxed">
          <div className="space-y-4 pb-6 border-b border-gray-100">
            <p>
              MEGAMAN<sup>®</sup> operates Smart Home Systems and the corresponding Infinite IoT Lighting Applications (“App”) and we are committed to respecting and protecting your data and your privacy. This policy informs you of how we collect, use and disclose personal data when you use the App and your rights in respect of that personal data.
            </p>
            <p>
              We endeavour to be transparent about how we use any personal data we collect. By confirming your consent in the course of downloading and/or accessing and/or using any part of the App, you agree to the collection and use of personal data in accordance with this policy.
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              What this policy covers
            </h2>
            <p>This Policy informs you of our policies regarding:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Ownership of Data and Consent</li>
              <li>What data we collect</li>
              <li>How and why we collect Personal (and other types of) Data</li>
              <li>How we use Personal Data</li>
              <li>Transfer of Data</li>
              <li>Circumstances under which we would share Personal Data / Third Parties with access to Personal Data</li>
              <li>How we secure your Personal Data</li>
              <li>Children’s Privacy</li>
              <li>What are your responsibilities and What are your choice</li>
              <li>The use of Cookies and Other Tracking Technologies</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              Ownership of Data and Consent
            </h2>
            <p>
              You are the owner of your data. By confirming your consent in the course of creating an account, downloading and/or accessing and/or using any part of the App you agree to be bound by the{' '}
              <Link href="/products/smart-lighting/terms-of-use" className="text-[#005288] font-medium hover:underline">
                Terms of use
              </Link>{' '}
              and you further grant to MEGAMAN<sup>®</sup> a non-exclusive right to handle your data, including Personal Data, according to the terms set out in this Policy.
            </p>
            <p>
              You are entitled and may request a copy of all Personal Data that we hold about you or, if you have any questions relating to your Personal Data, please contact us.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              What Data we collect
            </h2>
            <p>
              We collect personal data you provided to us, and also usage data, cookies data and non-personally identifiable data that we collect automatically.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              How and why we collect Personal (and other types of) Data
            </h2>
            <p>
              The App obtains the personal data you provide when you download and register the App. Registration is mandatory in order to be able to use the features of the App and its related services.
            </p>
            <div>
              <p className="mb-2">
                <strong className="font-semibold text-gray-900">Personal Data:</strong> When you create an account to use the App you will be required to provide us with personally identifiable information (‘Personal Data’) that can be used to contact you and/or identify you and/or provide you with a tailored service based on your subscription to the App. Personal Data may include, but not be limited to:
              </p>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>First and Last name</li>
                <li>Email address</li>
                <li>Contact numbers</li>
                <li>Address</li>
                <li>Transaction-related information</li>
                <li>Cookies and Usage Data</li>
              </ul>
            </div>
            <p>
              We do not sell or rent any Personal Data supplied by our customers and we only share information in accordance with the terms of this policy.
            </p>
            <p>
              If you submit personally identifiable information in response to anything contained in the App, this may require us collecting Personal Data. This Personal Data will only be used for the purpose for which it was intended but will, at all times, be done in accordance with our{' '}
              <Link href="/products/smart-lighting/terms-of-use" className="text-[#005288] font-medium hover:underline">
                Terms of Use
              </Link>{' '}
              and this Privacy Policy.
            </p>
            <p>
              Any further e-mail addresses, phone numbers and other contact information submitted to MEGAMAN<sup>®</sup> voluntarily in the course of inquiries and comments are used only for purposes of taking action in relation to the nature of the inquiry or comment.
            </p>
            <div>
              <p className="mb-2">
                <strong className="font-semibold text-gray-900">Usage Data:</strong> We may collect information that your mobile device sends whenever you access the App (‘Usage Data’). This Usage Data may include, but not be limited to:
              </p>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>Type of mobile device</li>
                <li>Your mobile device unique ID</li>
                <li>The IP address of your mobile device</li>
                <li>Your mobile operating system and version</li>
                <li>The type of mobile internet browser you use</li>
                <li>Unique device identifiers</li>
                <li>Time logs</li>
                <li>Diagnostic data</li>
                <li>Real-time location information</li>
                <li>Information about the way you use the App</li>
              </ul>
            </div>
            <p>
              <strong className="font-semibold text-gray-900">Cookies Data:</strong> Cookies are small files that are stored on your device for record-keeping purposes. We use cookies and similar tracking technologies (like beacons, tags and scripts) to collect and track information and your use of the App to enable us to analyse and improve the App and our service to you.
            </p>
            <p>
              <strong className="font-semibold text-gray-900">Non-personally Identifiable Data:</strong> This information is collected through the cookies and is used to periodically analyse the App logs to assess aggregate usage trends in order to better serve the needs of our customers. This information may also be used for purposes of systems administration, server troubleshooting and security purposes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              How we use Personal Data
            </h2>
            <p>The data that is collected is being used for different purposes, including:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>To provide a service and to maintain the App</li>
              <li>To notify you of any changes to the App</li>
              <li>To enable you to participate in the interactive features of the App if and when you choose to do so</li>
              <li>To provide customer care and support</li>
              <li>To provide analysis of the information to that we can improve our service and our App</li>
              <li>To monitor the usage of the App</li>
              <li>To detect, prevent and address any technical issues</li>
              <li>To comply with legal obligations</li>
              <li>Marketing promotions</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              Transfer of Data
            </h2>
            <p>
              Your information, including Personal Data, may be transferred to – and maintained on – servers that are located outside of your country where the data protection laws may differ from those in your country of residence.
            </p>
            <p>
              If you are located in the European Economic Area (EEA) and United Kingdom (UK) and choose to provide information to us, please note that we process data, including personal data in a cloud-based server in the EEA. Technical support for such data processing may be located outside of the EEA.
            </p>
            <p>
              Your consent to this Privacy Policy followed by your submission of such data through the App represents your agreement to such transfer of your data.
            </p>
            <p>
              MEGAMAN will take all reasonable and required steps to ensure that your data is treated securely and in accordance with this Privacy Policy and that no transfer of your Personal Data will take place to an organisation or country unless there are adequate controls in place, including the security of your data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              Circumstances under which we would share Personal Data / Third Parties with access to Personal Data
            </h2>
            <p>
              MEGAMAN<sup>®</sup> may disclose your Personal Data in the good faith belief that such action is necessary to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Comply with a legal obligation</li>
              <li>Protect and defend the rights or property of MEGAMAN<sup>®</sup> from legal claims</li>
              <li>Prevent or investigate possible wrongdoing in connection with the App</li>
              <li>Protect the personal safety of users of the App</li>
              <li>Perform service-related services</li>
              <li>Protect against legal liability</li>
            </ul>
            <p>
              We may employ third-party companies and/or individuals to perform service-related services in relation to the App or to assist us in analysing how the App is being used. These third parties will only have access to such Personal Data as is required to enable them to fulfil their legitimate tasks and are obligated not to disclose or use it for any other purpose.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              How we secure your Personal Data
            </h2>
            <p>
              The security of your data is very important to us. Although no data can be guaranteed to be 100% secure when transmitted over the internet or electronically stored, we do take precautionary measures by striving to use commercially acceptable means, such as secure servers, to protect the security of the transmitted and stored data. And to prevent the risks such as the unauthorized access, destruction or loss of your Personal Data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              Children’s Privacy
            </h2>
            <p>
              Our Terms set out that you are required to represent that you are of sufficient legal age to register your details. The App is not intended for anyone under the age of 16 (‘Children’). We will not, therefore, knowingly collect Personal Data from Children. If you are a parent/guardian and you are aware that your Children have provided us with Personal Data, please contact us.
            </p>
            <p>
              If we become aware that we have collected the Personal Data of Children, we will take steps to remove such information from our servers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              What are your Responsibilities and what are your Choices
            </h2>
            <p>
              <strong className="font-semibold text-gray-900">Your Responsibilities.</strong> It is your responsibility to ensure that the data you provide us are accurate, complete and up-to-date.
            </p>
            <p>
              <strong className="font-semibold text-gray-900">Managing Your Information.</strong> We will retain your data for as long as you use the App and for a reasonable time thereafter to fulfil our legal responsibilities. If you would like us to delete data that has been provided by you via the App, please contact us. Some or all of the user provided data is required for the App to function properly. Should you wish us to delete this data the App may not work anymore.
            </p>
            <p>
              <strong className="font-semibold text-gray-900">Opt-out.</strong> You can stop all collection of data by the App by uninstalling it and unplug all the system devices connected to the Internet. You can use the standard uninstall processes that are available as part of your mobile device or via the applicable mobile application marketplace or network to delete the App from your mobile devices. You can also opt-out and erase your registered accounts by contacting us.
            </p>
            <p>
              <strong className="font-semibold text-gray-900">Data-Portability.</strong> We can only provide you with a copy of the personal data we hold about you, you have the right to provide such information to other organizations. We will require your request regarding personal data to be accompanied by proof of identity to ensure that we are providing data to the right person.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              The use of Cookies and Other Tracking Technologies
            </h2>
            <p>
              <strong className="font-semibold text-gray-900">Cookies.</strong> Most browsers are set to accept cookies, but should you not wish to receive cookies we recommend that you set your browser to refuse these. Disabling cookies from this App may affect your ability to use all or parts of the App.
            </p>
            <p>
              <strong className="font-semibold text-gray-900">Google Analytics.</strong> We use Google Analytics to enable us to develop and improve our services and the App. Google Analytics makes use of cookies to see how you use the App. If you don’t want data to be reported by Google Analytics, you can opt-out by installing the Google Analytics Opt-Out Browser Add-On.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg md:text-xl font-semibold text-[#005288] uppercase tracking-wider">
              Changes of Privacy Policy
            </h2>
            <p>
              We reserve the right to make changes to this Policy from time to time. We will notify you either clearly on the home page of the App or by email that changes will be made to this Policy, that the amendments may be viewed and then they become effective.
            </p>
          </section>

          <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-gray-500">
            <span>Updated: May 2018</span>
            <Link href="/products/smart-lighting/terms-of-use" className="text-[#005288] font-bold uppercase tracking-wider hover:underline">
              Read Terms of Use &rarr;
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
