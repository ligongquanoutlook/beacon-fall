import Cocoa
import WebKit

private final class FogJournal {
    private let dir: URL
    private let mainURL: URL
    private let prevURL: URL

    init() {
        let appSupport = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first
            ?? URL(fileURLWithPath: NSHomeDirectory()).appendingPathComponent("Library/Application Support", isDirectory: true)
        self.dir = appSupport.appendingPathComponent("FogPort", isDirectory: true)
        self.mainURL = dir.appendingPathComponent("save.json")
        self.prevURL = dir.appendingPathComponent("save.prev.json")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    }

    func read() -> String {
        (try? String(contentsOf: mainURL, encoding: .utf8)) ?? ""
    }

    func previous() -> String {
        (try? String(contentsOf: prevURL, encoding: .utf8)) ?? ""
    }

    @discardableResult
    func store(_ raw: String) -> Bool {
        guard let data = raw.data(using: .utf8), !data.isEmpty else { return false }
        let fm = FileManager.default
        do {
            try fm.createDirectory(at: dir, withIntermediateDirectories: true)
            if fm.fileExists(atPath: mainURL.path),
               let oldData = try? Data(contentsOf: mainURL), !oldData.isEmpty {
                try oldData.write(to: prevURL, options: .atomic)
            }
            try data.write(to: mainURL, options: .atomic)
            return true
        } catch {
            return false
        }
    }

    func bootstrapScript() -> String {
        let payload: [String: String] = [
            "read": read(),
            "previous": previous()
        ]
        guard let jsonData = try? JSONSerialization.data(withJSONObject: payload, options: []),
              let jsonText = String(data: jsonData, encoding: .utf8) else {
            return "window.__fogMac={read:'',previous:''};"
        }
        return "window.__fogMac=\(jsonText);"
    }
}

private final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    private let journal = FogJournal()
    private var window: NSWindow!
    private var webView: WKWebView!
    private var isPlaying = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupMenus()
        setupWindow()
        loadGame()
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        if !isPlaying { return .terminateNow }
        if confirmQuit() {
            isPlaying = false
            return .terminateNow
        }
        return .terminateCancel
    }

    func windowShouldClose(_ sender: NSWindow) -> Bool {
        if !isPlaying { return true }
        if confirmQuit() {
            isPlaying = false
            return true
        }
        return false
    }

    private func confirmQuit() -> Bool {
        let alert = NSAlert()
        alert.messageText = "退出防守"
        alert.informativeText = "战役尚未结算，退出将结束本局。已结算的进度会保留。"
        alert.alertStyle = .informational
        alert.addButton(withTitle: "继续防守")
        alert.addButton(withTitle: "确认退出")
        return alert.runModal() == .alertSecondButtonReturn
    }

    private func setupMenus() {
        let mainMenu = NSMenu()

        let appItem = NSMenuItem()
        let appMenu = NSMenu(title: "雾港尸潮")
        appMenu.addItem(withTitle: "隐藏 雾港尸潮", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        let hideOthers = appMenu.addItem(withTitle: "隐藏其他", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
        hideOthers.keyEquivalentModifierMask = [.command, .option]
        appMenu.addItem(withTitle: "全部显示", action: #selector(NSApplication.unhideAllApplications(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "退出 雾港尸潮", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu
        mainMenu.addItem(appItem)

        let editItem = NSMenuItem()
        let editMenu = NSMenu(title: "编辑")
        editMenu.addItem(withTitle: "撤销", action: Selector(("undo:")), keyEquivalent: "z")
        editMenu.addItem(withTitle: "剪切", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        editMenu.addItem(withTitle: "拷贝", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        editMenu.addItem(withTitle: "粘贴", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        editMenu.addItem(withTitle: "全选", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        editItem.submenu = editMenu
        mainMenu.addItem(editItem)

        let viewItem = NSMenuItem()
        let viewMenu = NSMenu(title: "视图")
        let fsItem = viewMenu.addItem(withTitle: "进入/退出全屏", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        fsItem.keyEquivalentModifierMask = [.command, .control]
        viewItem.submenu = viewMenu
        mainMenu.addItem(viewItem)

        let winItem = NSMenuItem()
        let winMenu = NSMenu(title: "窗口")
        winMenu.addItem(withTitle: "最小化", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        winMenu.addItem(withTitle: "关闭窗口", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        winItem.submenu = winMenu
        mainMenu.addItem(winItem)

        NSApp.mainMenu = mainMenu
    }

    private func setupWindow() {
        let visible = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1280, height: 800)
        let width = min(1120.0, max(760.0, visible.width - 56.0))
        let height = min(880.0, max(600.0, visible.height - 64.0))
        let frame = NSRect(
            x: visible.origin.x + (visible.width - width) * 0.5,
            y: visible.origin.y + (visible.height - height) * 0.5,
            width: width,
            height: height
        )

        let verTag = (Bundle.main.object(forInfoDictionaryKey: "FogPortTag") as? String)
            ?? (Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String)
            ?? "V19.5"

        window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "雾港尸潮  ·  穿云机群   \(verTag)"
        window.minSize = NSSize(width: 388, height: 540)
        window.backgroundColor = NSColor(calibratedRed: 5.0 / 255.0, green: 20.0 / 255.0, blue: 31.0 / 255.0, alpha: 1.0)
        window.collectionBehavior = [.fullScreenPrimary]
        window.delegate = self

        let userController = WKUserContentController()
        userController.add(self, name: "fogMac")
        let bootScript = WKUserScript(
            source: journal.bootstrapScript(),
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        userController.addUserScript(bootScript)

        let config = WKWebViewConfiguration()
        config.userContentController = userController
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")

        webView = WKWebView(frame: window.contentView!.bounds, configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.setValue(false, forKey: "drawsBackground")

        window.contentView?.addSubview(webView)
        window.makeKeyAndOrderFront(nil)
    }

    private func loadGame() {
        let htmlURL = Bundle.main.url(forResource: "FogPort", withExtension: "html")
            ?? Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("雾港尸潮.html")
        guard FileManager.default.fileExists(atPath: htmlURL.path) else {
            let alert = NSAlert()
            alert.messageText = "找不到游戏资源"
            alert.informativeText = "应用包内缺少 FogPort.html，请重新下载完整安装包。"
            alert.alertStyle = .critical
            alert.runModal()
            NSApp.terminate(nil)
            return
        }
        webView.loadFileURL(htmlURL, allowingReadAccessTo: htmlURL.deletingLastPathComponent())
    }

    // MARK: - WKScriptMessageHandler

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "fogMac", let body = message.body as? [String: Any],
              let type = body["type"] as? String else { return }

        if type == "store", let raw = body["raw"] as? String {
            let ok = journal.store(raw)
            if !ok {
                webView.evaluateJavaScript("document.getElementById('diskWarning')&&(document.getElementById('diskWarning').hidden=false);", completionHandler: nil)
            }
        } else if type == "event", let msg = body["msg"] as? String {
            switch msg {
            case "playing":
                isPlaying = true
            case "idle":
                isPlaying = false
            case "fullscreen":
                window.toggleFullScreen(nil)
            default:
                break
            }
        }
    }

    // MARK: - WKNavigationDelegate & WKDownloadDelegate

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download)
            return
        }
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            decisionHandler(.cancel)
            return
        }
        if scheme == "file" || scheme == "about" || scheme == "data" || scheme == "blob" {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        DispatchQueue.main.async { [weak self] in
            let panel = NSSavePanel()
            panel.nameFieldStringValue = suggestedFilename.isEmpty ? "雾港存档.json" : suggestedFilename
            panel.canCreateDirectories = true
            guard let win = self?.window else {
                completionHandler(nil)
                return
            }
            panel.beginSheetModal(for: win) { result in
                completionHandler(result == .OK ? panel.url : nil)
            }
        }
    }

    // MARK: - WKUIDelegate

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.beginSheetModal(for: window) { result in
            completionHandler(result == .OK ? panel.urls : nil)
        }
    }
}

@main
enum FogPortMacMain {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.regular)
        let delegate = AppDelegate()
        app.delegate = delegate
        withExtendedLifetime(delegate) {
            app.run()
        }
    }
}
