"use strict";

const releaseStatus = document.querySelector("#release-status");
const releaseRetry = document.querySelector("#release-retry");

if (releaseStatus && releaseRetry) {
    const loadLatestRelease = async () => {
        releaseStatus.textContent = "Loading the latest release…";
        releaseRetry.hidden = true;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch("http://localhost:8080/api/version", {
                signal: controller.signal,
                credentials: "omit"
            });

            if (!response.ok) {
                throw new Error(`API returned HTTP ${response.status}`);
            }

            const release = await response.json();
            if (typeof release.tag_name !== "string" || !release.tag_name.trim()) {
                throw new Error("API returned an invalid release");
            }

            addValuesToHtml(release);
        } catch (error) {
            console.error("Could not load the version number:", error);
            releaseStatus.textContent = "The version number could not be loaded. Please try again.";
            releaseRetry.hidden = false;
        } finally {
            clearTimeout(timeout);
        }
    };

    const addValuesToHtml = release => {
        releaseStatus.textContent = `Latest version: ${release.tag_name}`;
    }

    releaseRetry.addEventListener("click", loadLatestRelease);
    loadLatestRelease();
}
