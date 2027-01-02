// New courses and fixes without a new install: files put in the "mods" folder of the game's own storage are used in place of the ones it came with.
// Either loose files (game.js, course_x.bin, sound.mp3 ...) or one "mowgli.pack" holding any number of them (native/tools/pack.mjs makes it).
#pragma once
#include <cstdint>
#include <functional>
#include <string>
#include <vector>
namespace mods {
constexpr int ENGINE = 2;                                          // goes up whenever the scripts are given something new to call, so that a pack is never run by a game too old for it
void init(const std::string& save, const std::string& assets, int64_t since, std::function<void(const char*)> log); // files older than `since` (when the game was installed) are left out
std::vector<uint8_t> read(const std::string& name);                // from the folder if there, otherwise as installed
std::string sound(const std::string& name, std::vector<uint8_t>& bytes); // where a sound comes from, and its contents if out of the pack
int count();                                                       // how many files are being used from the folder
void fell();                                                       // they do not work: back to the installed ones, until something newer is put there
void fine();                                                       // they have been running for a while
}
