#include "mods.h"
#include <algorithm>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <map>
#include <sstream>
#include <chrono>
namespace fs = std::filesystem;
namespace mods {
struct From { std::string file; uint64_t at = 0, n = 0; bool packed = false; };
static std::map<std::string, From> have; static std::string dir, save, assets; static std::function<void(const char*)> say; static int64_t newest = 0; static bool tried = false;
static bool plain(const std::string& n) { return !n.empty() && n.size() < 80 && n[0] != '.' && n.find("..") == std::string::npos && n.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.-") == std::string::npos; }
static std::string base(const std::string& n) { auto s = n.find_last_of("/\\"); return s == std::string::npos ? n : n.substr(s + 1); }
static std::vector<uint8_t> slurp(const std::string& f, uint64_t at = 0, int64_t n = -1) { std::ifstream i(f, std::ios::binary | std::ios::ate); if (!i) return {}; const uint64_t all = uint64_t(i.tellg()); if (n < 0) n = int64_t(all); if (at > all || uint64_t(n) > all - at) return {}; std::vector<uint8_t> b(static_cast<size_t>(n)); i.seekg(std::streamoff(at)); i.read(reinterpret_cast<char*>(b.data()), std::streamsize(n)); return b; }
static int64_t when(const fs::path& p) { std::error_code e; auto t = fs::last_write_time(p, e); if (e) return 0; auto s = std::chrono::system_clock::now() + std::chrono::duration_cast<std::chrono::system_clock::duration>(t - fs::file_time_type::clock::now()); return std::chrono::duration_cast<std::chrono::seconds>(s.time_since_epoch()).count(); }
static int64_t note(const char* n) { std::ifstream f(save + n); int64_t v = 0; f >> v; return v; }
/** "MOWGLI-PACK 1 <engine>", then "<bytes> <name>" a line, an empty line, and the files one after another. */
static void pack(const std::string& f) {
    std::ifstream i(f, std::ios::binary); std::string l; if (!i || !std::getline(i, l)) return; std::istringstream h(l); std::string w; int form = 0, eng = 0; h >> w >> form >> eng;
    if (w != "MOWGLI-PACK" || form != 1) { say("mods: that is not a pack this game can read"); return; } if (eng != ENGINE) { say("mods: the pack was made for another version of the game, so it is left out"); return; }
    std::vector<std::pair<std::string, uint64_t>> in; while (std::getline(i, l) && !l.empty() && in.size() < 2000) { std::istringstream q(l); uint64_t n; std::string nm; if (!(q >> n >> nm) || !plain(nm)) { say("mods: the pack is damaged, so it is left out"); return; } in.emplace_back(nm, n); }
    uint64_t at = uint64_t(i.tellg()), end = at; std::error_code e; const uint64_t all = fs::file_size(f, e); for (auto& [n, z] : in) { if (z > all || end > all - z) { say("mods: the pack is cut short, so it is left out. Send it again"); return; } end += z; } if (end != all) { say("mods: the pack is cut short, so it is left out. Send it again"); return; }
    for (auto& [n, z] : in) { have[n] = {f, at, z, true}; at += z; }
}
void init(const std::string& s, const std::string& a, int64_t since, std::function<void(const char*)> log) {
    have.clear(); newest = 0; tried = false; save = s; assets = a; say = std::move(log); dir = save + "mods"; std::error_code e; fs::create_directories(dir, e); const std::string rd = dir + "/readme.txt"; if (!fs::exists(rd, e)) { std::ofstream o(rd); o << "Put mowgli.pack in this folder and start Mowgli Kart again: the new courses in it are used without installing anything.\nTo go back, delete it. Installing a newer version of the game leaves older files here alone.\n"; }
    std::vector<fs::path> l; int old = 0; for (fs::directory_iterator i(dir, e), z; !e && i != z; i.increment(e)) { std::error_code q; if (!i->is_regular_file(q)) continue; const auto n = i->path().filename().string(); if (n == "readme.txt" || !plain(n)) continue; const int64_t t = when(i->path()); if (t < since) { old++; continue; } newest = std::max(newest, t); l.push_back(i->path()); }
    if (old) say(("mods: " + std::to_string(old) + " left out, older than the installed game").c_str()); if (l.empty()) return;
    if (note("mods-bad.txt") >= newest) { say("mods: left out, they did not work last time"); return; }
    if (note("mods-try.txt") >= newest) { fell(); say("mods: left out, the game stopped while starting with them"); return; }
    std::sort(l.begin(), l.end()); for (auto& p : l) if (p.filename() == "mowgli.pack") pack(p.string()); for (auto& p : l) if (p.filename() != "mowgli.pack") have[p.filename().string()] = {p.string()}; // a loose file beats the one in the pack
    if (have.empty()) return; { std::ofstream o(save + "mods-try.txt"); o << newest; } tried = true; say(("mods: using " + std::to_string(have.size()) + " files from the mods folder").c_str());
}
std::vector<uint8_t> read(const std::string& name) { auto i = have.find(base(name)); if (i != have.end()) { auto b = i->second.packed ? slurp(i->second.file, i->second.at, int64_t(i->second.n)) : slurp(i->second.file); if (!b.empty()) return b; say(("mods: could not read " + name).c_str()); } return slurp(assets + name); }
std::string sound(const std::string& name, std::vector<uint8_t>& b) { auto i = have.find(base(name)); if (i == have.end()) return assets + name; if (!i->second.packed) return i->second.file; b = slurp(i->second.file, i->second.at, int64_t(i->second.n)); return i->second.file + "/" + name; }
int count() { return int(have.size()); }
void fell() { { std::ofstream o(save + "mods-bad.txt"); o << newest; } have.clear(); tried = false; std::error_code e; fs::remove(save + "mods-try.txt", e); }
void fine() { if (!tried) return; tried = false; std::error_code e; fs::remove(save + "mods-try.txt", e); }
}
