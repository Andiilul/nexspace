import { Box, Flex, Icon } from "@chakra-ui/react";
import { NSPButton } from "../ui/NSPButton";
import { colors } from "../../../../shared/palette";
import { IoMdClose } from "react-icons/io";
import { MdFullscreen, MdOutlineFullscreenExit } from "react-icons/md";
import { useEffect, useLayoutEffect, useState } from "react";
import { zoomLevels, type ZoomLevel } from "../../../../shared/zoom";
import { BiZoomIn, BiZoomOut } from "react-icons/bi";

export default function TitleBar() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [zoomError, setZoomError] = useState("");
  useEffect(() => {
    let active = true;
    let receivedEvent = false;
    const unsubscribe = window.nexspace.zoom.onChange((level) => {
      receivedEvent = true;
      setZoom(level);
    });
    void window.nexspace.zoom
      .get()
      .then((level) => {
        if (active && !receivedEvent) setZoom(level);
      })
      .catch(console.error);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  const changeZoom = async (action: () => Promise<number>) => {
    try {
      setZoom(await action());
      setZoomError("");
    } catch (error) {
      setZoomError(
        error instanceof Error ? error.message : "Unable to change zoom.",
      );
    }
  };
  useEffect(() => {
    let active = true;
    let receivedEvent = false;
    const unsubscribe = window.nexspace.onFullscreenChange((fullscreen) => {
      receivedEvent = true;
      setIsFullscreen(fullscreen);
      setRevealed(false);
    });
    void window.nexspace
      .getFullscreen()
      .then((fullscreen) => {
        if (active && !receivedEvent) setIsFullscreen(fullscreen);
      })
      .catch(console.error);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  const visible = !isFullscreen || revealed;
  useLayoutEffect(() => {
    document.documentElement.style.setProperty(
      "--titlebar-height",
      isFullscreen ? "0px" : "24px",
    );
  }, [isFullscreen]);

  const handleFullscreen = () => {
    window.nexspace.fullscreen();
  };
  return (
    <Box
      position={isFullscreen ? "fixed" : "sticky"}
      top="0"
      left="0"
      right="0"
      zIndex="1000"
      height={isFullscreen ? (visible ? "28px" : "4px") : "24px"}
      onMouseEnter={() => setRevealed(true)}
      onMouseLeave={() => setRevealed(false)}
    >
      <Flex
        inert={!visible}
        position={isFullscreen ? "absolute" : "relative"}
        top="0"
        width="full"
        bg={colors.canvas}
        transform={visible ? "translateY(0)" : "translateY(-100%)"}
        transition="transform 150ms ease"
        pointerEvents={visible ? "auto" : "none"}
        h="24px"
        align="center"
        justify="flex-end"
        css={{ WebkitAppRegion: isFullscreen ? "no-drag" : "drag" }}
      >
        <Flex align="center" gap="3" css={{ WebkitAppRegion: "no-drag" }}>
          <Flex align="center" gap="1" title={zoomError || "App zoom"}>
            <NSPButton
              aria-label="Zoom out"
              variant="ghost"
              rounded="none"
              minWidth="24px"
              width="28px"
              height="24px"
              px="0"
              disabled={zoom <= 50}
              onClick={() =>
                void changeZoom(() => window.nexspace.zoom.step("out"))
              }
            >
              <BiZoomOut />
            </NSPButton>
            {zoom}%
            <NSPButton
              aria-label="Zoom in"
              variant="ghost"
              rounded="none"
              minWidth="24px"
              width="28px"
              height="24px"
              px="0"
              disabled={zoom >= 150}
              onClick={() =>
                void changeZoom(() => window.nexspace.zoom.step("in"))
              }
            >
              <BiZoomIn />
            </NSPButton>
          </Flex>
          {zoomError && (
            <Box role="alert" fontSize="xs" color={colors.warning}>
              {zoomError}
            </Box>
          )}
          <Flex>
            <NSPButton
              width="48px"
              aria-label={
                isFullscreen ? "Exit Fullscreen(F11)" : "Fullscreen(F11)"
              }
              variant="subtle"
              rounded="none"
              height="24px"
              marginRight="12px"
              onClick={handleFullscreen}
            >
              <Icon>
                {isFullscreen ? <MdOutlineFullscreenExit /> : <MdFullscreen />}
              </Icon>
            </NSPButton>
            <NSPButton
              width="48px"
              aria-label="Minimize"
              variant="subtle"
              rounded="none"
              height="24px"
              onClick={() => window.nexspace.minimize()}
            >
              _
            </NSPButton>

            <NSPButton
              width="48px"
              aria-label="Maximize atau restore"
              height="24px"
              rounded="none"
              variant="subtle"
              onClick={() => window.nexspace.maximize()}
            >
              □
            </NSPButton>

            <NSPButton
              width="48px"
              aria-label="Tutup"
              variant="solid"
              height="24px"
              rounded="none"
              _hover={{ bg: colors.accentDark, color: "white" }}
              onClick={() => window.nexspace.close()}
            >
              <Box display="flex" alignItems="center" justifyContent="center">
                <Icon size="xs" color="inherit">
                  <IoMdClose />
                </Icon>
              </Box>
            </NSPButton>
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}
