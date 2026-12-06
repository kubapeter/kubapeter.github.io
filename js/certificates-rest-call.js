"use strict";

const certificatesStatus = document.querySelector("#certificates-status");
const certificatesRetry = document.querySelector("#certificates-retry");

if (certificatesStatus && certificatesRetry) {
    const loadLatestCertificates = async () => {
        certificatesStatus.textContent = "Loading the certificates…";
        certificatesRetry.hidden = true;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch("http://localhost:8080/api/certificates", {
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
            certificatesStatus.textContent = "The version number could not be loaded. Please try again.";
            certificatesRetry.hidden = false;
        } finally {
            clearTimeout(timeout);
        }
    };

    const addValuesToHtml = certificates => {
        certificatesStatus.textContent = `Certificate through REST: ${certificates[0].title} (${certificates[0].issuer})`;
    }

    certificatesRetry.addEventListener("click", loadLatestCertificates);
    loadLatestCertificates();
}