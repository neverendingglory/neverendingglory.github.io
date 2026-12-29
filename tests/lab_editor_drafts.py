"""Check Design Lab draft retention and saved template visibility offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def open_tool(page, name):
    page.click('[data-workspace="Lab"]')
    page.click(f'.rooms63 .lab-tool-card-btn76[data-tool="{name}"]')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(390, 844), (1440, 900)]:
        page = browser.new_page(viewport=dict(width=width, height=height), offline=True,
                                has_touch=width == 390, is_mobile=width == 390)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
        page.wait_for_selector("#previewMount svg")
        open_tool(page, "Templates")
        assert not page.is_visible("#tplSearch58")
        page.click("#templateSave summary")
        page.fill("#tplName58", "Test")
        page.click("#btnSaveTpl58")
        page.fill("#tplSearch58", "absent")
        page.click(".tpl58-empty button")
        assert page.inner_text(".tpl58-meta strong") == "Test"
        page.fill("#tplSearch58", "absent")
        data = page.evaluate("JSON.stringify(loadUserTemplates58()[0])")
        page.set_input_files("#inpImportTpl58", dict(name="copy.json", mimeType="application/json",
                                                     buffer=data.encode()))
        page.click(".tpl58-del")
        page.click("#studioDialogCancel")
        assert page.input_value("#tplSearch58") == "" and page.is_visible(".tpl58-card")
        page.click("#labClose")

        open_tool(page, "Lettering")
        assert not page.is_visible("#strip29")
        page.select_option("#side29", "right")
        page.fill("#strip29", "ABC")
        page.select_option("#mode29", "latin")
        page.fill("#roman29", "KIBA")
        page.click("#letterPosition29 summary")
        page.locator("#charDx29").press("ArrowRight")
        page.click("#btnOpenTypoStudio75")
        assert page.input_value("#inpTypoTitle75") == "KIBA"
        page.click("#btnTypoBack75")
        assert page.input_value("#strip29") == "ABC"
        assert page.input_value("#charDx29") == "1"
        page.click("#use29")
        assert page.evaluate("stickers[ui.activeIdx].titleText") == "KIBA"
        assert not errors, errors
        page.close()
        print(width, "editor drafts passed", flush=True)
    browser.close()
