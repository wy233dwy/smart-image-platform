import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Layout } from "@/components/Layout"
import { Home } from "@/pages/Home"
import { Text2Img } from "@/pages/generate/Text2Img"
import { Img2Img } from "@/pages/generate/Img2Img"
import { SuperResolution } from "@/pages/enhance/SuperResolution"
import { Denoise } from "@/pages/enhance/Denoise"
import { Inpaint } from "@/pages/repair/Inpaint"
import { WatermarkRemove } from "@/pages/repair/WatermarkRemove"
import { AutoMatting } from "@/pages/matting/AutoMatting"
import { BackgroundReplace } from "@/pages/matting/BackgroundReplace"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/generate/text2img" element={<Text2Img />} />
          <Route path="/generate/img2img" element={<Img2Img />} />
          <Route path="/enhance/super-resolution" element={<SuperResolution />} />
          <Route path="/enhance/denoise" element={<Denoise />} />
          <Route path="/repair/inpaint" element={<Inpaint />} />
          <Route path="/repair/watermark" element={<WatermarkRemove />} />
          <Route path="/matting/auto" element={<AutoMatting />} />
          <Route path="/matting/background" element={<BackgroundReplace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
