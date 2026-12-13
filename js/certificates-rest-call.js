"use strict";

const certificatesStatus = document.querySelector("#certificates-status");
const certificatesList = document.querySelector("#certificates-list");
const certificatesRetry = document.querySelector("#certificates-retry");

if (certificatesStatus && certificatesList && certificatesRetry) {
    const loadLatestCertificates = async () => {
        certificatesStatus.textContent = "Loading the certificates…";
        certificatesList.replaceChildren();
        certificatesRetry.hidden = true;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            //const response = await fetch("http://localhost:8080/api/certificates", { // for local development
            const response = await fetch("https://kubapeter-github-io-backend.onrender.com/api/certificates", {
                signal: controller.signal,
                credentials: "omit"
            });

            if (!response.ok) {
                throw new Error(`API returned HTTP ${response.status}`);
            }

            const certificates = await response.json();
            if (!Array.isArray(certificates)) {
                throw new Error("API returned an invalid response");
            }

            addValuesToHtml(certificates);
        } catch (error) {
            console.error("Could not load any certificates:", error);
            certificatesStatus.textContent = "The certificates could not be loaded. Please try again.";
            certificatesRetry.hidden = false;
        } finally {
            clearTimeout(timeout);
        }
    };

    const addValuesToHtml = certificates => {
        certificatesList.replaceChildren();

        if (certificates.length === 0) {
            certificatesStatus.textContent = "No certificates were returned by the API.";
            return;
        }

        certificatesStatus.textContent = `${certificates.length} certificate${certificates.length === 1 ? "" : "s"} loaded.`;

        certificates.forEach(certificate => {
            const card = document.createElement("article");
            card.className = "detail-card certificate-card";

            if (certificate.issuerLogoUrl) {
                const logo = document.createElement("img");
                logo.className = "certificate-logo";
                logo.src = certificate.issuerLogoUrl;
                logo.alt = `${certificate.issuer ?? "Issuer"} logo`;
                logo.loading = "lazy";
                card.append(logo);
            }

            const title = document.createElement("h2");
            title.textContent = certificate.title ?? "Untitled certificate";
            card.append(title);

            const details = document.createElement("dl");
            details.className = "certificate-details";

            const addDetail = (label, value) => {
                const term = document.createElement("dt");
                term.textContent = label;
                const description = document.createElement("dd");
                description.textContent = value;
                details.append(term, description);
            };

            addDetail("Title", certificate.title ?? "N/A");
            addDetail("Issuer", certificate.issuer ?? "N/A");
            addDetail("Completion date", certificate.completionDate ?? "N/A");

            card.append(details);

            if (certificate.certificateUrl || certificate.courseUrl) {
                const actions = document.createElement("div");
                actions.className = "hero-actions";

                if (certificate.certificateUrl) {
                    const certificateLink = document.createElement("a");
                    certificateLink.className = "button button-primary";
                    certificateLink.href = certificate.certificateUrl;
                    certificateLink.textContent = "View digital certificate";
                    certificateLink.target = "_blank";
                    certificateLink.rel = "noopener noreferrer";
                    actions.append(certificateLink);
                }

                if (certificate.courseUrl) {
                    const courseLink = document.createElement("a");
                    courseLink.className = "text-link";
                    courseLink.href = certificate.courseUrl;
                    courseLink.textContent = "View course";
                    courseLink.target = "_blank";
                    courseLink.rel = "noopener noreferrer";
                    actions.append(courseLink);
                }

                card.append(actions);
            }

            certificatesList.append(card);
        });
    };

    certificatesRetry.addEventListener("click", loadLatestCertificates);
    loadLatestCertificates();
}