import { Flex, Icon } from '@chakra-ui/react';
import { FiMaximize, FiMaximize2, FiMinus, FiPlus } from 'react-icons/fi';
import { NSPButton } from '../../../components/ui/NSPButton';
import { colors } from '../../../../../shared/palette';

export default function CanvasViewportToolbar({ disabled, onZoomIn, onZoomOut, onFitView, onFullscreen }: {
  disabled: boolean; onZoomIn: () => void; onZoomOut: () => void; onFitView: () => void; onFullscreen: () => void;
}) {
  const actions = [
    { label: 'Zoom in canvas', icon: FiPlus, run: onZoomIn },
    { label: 'Zoom out canvas', icon: FiMinus, run: onZoomOut },
    { label: 'Fit canvas to view', icon: FiMaximize, run: onFitView },
    { label: 'Toggle canvas fullscreen', icon: FiMaximize2, run: onFullscreen },
  ];
  return <Flex role="toolbar" aria-label="Canvas view controls" direction="column" position="absolute" left="4" bottom="4" zIndex="6"
    gap="1" p="1" bg={colors.surface} color={colors.text} borderWidth="1px" borderColor={colors.border} borderRadius="lg" shadow="md">
    {actions.map(action => <NSPButton key={action.label} size="xs" variant="ghost" boxSize="8" minWidth="8" p="0" color={colors.text}
      aria-label={action.label} title={action.label} disabled={disabled} onClick={action.run}>
      <Icon as={action.icon} boxSize="4" />
    </NSPButton>)}
  </Flex>;
}
