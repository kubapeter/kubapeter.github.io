"use strict";

const certificatesStatus = document.querySelector("#certificates-status");
const certificatesList = document.querySelector("#certificates-list");
const certificatesRetry = document.querySelector("#certificates-retry");
const certificateCardTemplate = document.querySelector("#certificate-card-template");

if (certificatesStatus && certificatesList && certificatesRetry && certificateCardTemplate) {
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
            const card = certificateCardTemplate.content.firstElementChild.cloneNode(true);
            const logo = card.querySelector(".issuer-logo");
            const title = card.querySelector("[data-certificate-title]");
            const summary = card.querySelector("[data-certificate-summary]");
            const actions = card.querySelector("[data-certificate-actions]");

            if (certificate.issuerLogoUrl) {
                logo.src = certificate.issuerLogoUrl.replace(/^http:/, "https:");
                logo.alt = `${certificate.issuer ?? "Issuer"} logo`;
            } else {
                logo.remove();
            }

            title.textContent = certificate.title ?? "Untitled certificate";
            summary.textContent = `Issued by ${certificate.issuer ?? "N/A"} · Completed ${formatCompletionDate(certificate.completionDate)}`;

            if (certificate.certificateUrl || certificate.courseUrl) {
                if (certificate.certificateUrl) {
                    const certificateLink = document.createElement("a");
                    certificateLink.className = "button button-primary";
                    certificateLink.href = certificate.certificateUrl;
                    certificateLink.textContent = "View digital certificate";
                    certificateLink.target = "_blank";
                    certificateLink.rel = "noopener noreferrer";
                    const certificateArrow = document.createElement("span");
                    certificateArrow.setAttribute("aria-hidden", "true");
                    certificateArrow.textContent = "↗";
                    certificateLink.append(" ", certificateArrow);
                    actions.append(certificateLink);
                }

                if (certificate.courseUrl) {
                    const courseLink = document.createElement("a");
                    courseLink.className = "text-link";
                    courseLink.href = certificate.courseUrl;
                    courseLink.textContent = "View course";
                    courseLink.target = "_blank";
                    courseLink.rel = "noopener noreferrer";
                    const courseArrow = document.createElement("span");
                    courseArrow.setAttribute("aria-hidden", "true");
                    courseArrow.textContent = "↗";
                    courseLink.append(" ", courseArrow);
                    actions.append(courseLink);
                }

                card.append(actions);
            } else {
                actions.remove();
            }

            certificatesList.append(card);
        });
    };

    const formatCompletionDate = value => {
        if (typeof value !== "string") {
            return "N/A";
        }

        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        if (!match) {
            return "N/A";
        }

        const [, yearValue, monthValue, dayValue] = match;
        const year = Number(yearValue);
        const month = Number(monthValue);
        const day = Number(dayValue);
        const date = new Date(Date.UTC(year, month - 1, day));

        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
            return "N/A";
        }

        return new Intl.DateTimeFormat("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
        }).format(date);
    };

    certificatesRetry.addEventListener("click", loadLatestCertificates);
    loadLatestCertificates();
}