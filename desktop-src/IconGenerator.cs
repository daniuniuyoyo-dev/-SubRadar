using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

static class IconGenerator
{
    const int Size = 1024;

    static void Main()
    {
        string output = Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location);
        // 允许通过参数指定输出目录；默认当前目录
        string[] args = Environment.GetCommandLineArgs();
        if (args.Length > 1)
        {
            output = args[1];
        }
        Directory.CreateDirectory(output);

        using (Bitmap master = new Bitmap(Size, Size, PixelFormat.Format32bppArgb))
        {
            using (Graphics g = Graphics.FromImage(master))
            {
                Render(g);
            }
            master.Save(Path.Combine(output, "icon-1024.png"), ImageFormat.Png);

            int[] sizes = new int[] { 16, 24, 32, 48, 64, 128, 256 };
            List<byte[]> images = new List<byte[]>();
            List<int> imageSizes = new List<int>();

            foreach (int size in sizes)
            {
                using (Bitmap small = new Bitmap(size, size, PixelFormat.Format32bppArgb))
                {
                    using (Graphics g = Graphics.FromImage(small))
                    {
                        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                        g.CompositingQuality = CompositingQuality.HighQuality;
                        g.SmoothingMode = SmoothingMode.HighQuality;
                        g.DrawImage(master, new Rectangle(0, 0, size, size));
                    }
                    images.Add(EncodeIconBitmap(small));
                    imageSizes.Add(size);
                }
            }

            using (FileStream fs = File.Create(Path.Combine(output, "app.ico")))
            using (BinaryWriter bw = new BinaryWriter(fs))
            {
                bw.Write((ushort)0);
                bw.Write((ushort)1);
                bw.Write((ushort)images.Count);
                int offset = 6 + 16 * images.Count;
                for (int i = 0; i < images.Count; i++)
                {
                    int s = imageSizes[i];
                    bw.Write((byte)(s >= 256 ? 0 : s));
                    bw.Write((byte)(s >= 256 ? 0 : s));
                    bw.Write((byte)0);
                    bw.Write((byte)0);
                    bw.Write((ushort)1);
                    bw.Write((ushort)32);
                    bw.Write((uint)images[i].Length);
                    bw.Write((uint)offset);
                    offset += images[i].Length;
                }
                foreach (byte[] data in images)
                {
                    bw.Write(data);
                }
            }
        }
    }

    static byte[] EncodeIconBitmap(Bitmap bmp)
    {
        int w = bmp.Width;
        int h = bmp.Height;
        int maskStride = ((w + 31) / 32) * 4;
        int xorSize = w * h * 4;
        int maskSize = maskStride * h;

        using (MemoryStream ms = new MemoryStream())
        using (BinaryWriter bw = new BinaryWriter(ms))
        {
            bw.Write(40);
            bw.Write(w);
            bw.Write(h * 2);
            bw.Write((ushort)1);
            bw.Write((ushort)32);
            bw.Write(0);
            bw.Write(xorSize + maskSize);
            bw.Write(0);
            bw.Write(0);
            bw.Write(0);
            bw.Write(0);

            byte[] mask = new byte[maskSize];
            for (int y = h - 1; y >= 0; y--)
            {
                for (int x = 0; x < w; x++)
                {
                    Color c = bmp.GetPixel(x, y);
                    bw.Write(c.B);
                    bw.Write(c.G);
                    bw.Write(c.R);
                    bw.Write(c.A);
                    if (c.A < 16)
                    {
                        int row = h - 1 - y;
                        mask[row * maskStride + (x / 8)] |= (byte)(1 << (7 - (x % 8)));
                    }
                }
            }
            bw.Write(mask);
            bw.Flush();
            return ms.ToArray();
        }
    }

    static void Render(Graphics g)
    {
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
        g.CompositingQuality = CompositingQuality.HighQuality;

        RectangleF body = new RectangleF(64, 64, 896, 896);
        using (GraphicsPath rounded = Rounded(body, 216))
        {
            using (LinearGradientBrush bg = new LinearGradientBrush(
                body,
                Color.FromArgb(255, 255, 255, 255),
                Color.FromArgb(255, 230, 237, 247),
                45f
            ))
            {
                g.FillPath(bg, rounded);
            }

            // 底部极浅的冷色阴影
            g.SetClip(rounded);
            using (LinearGradientBrush shade = new LinearGradientBrush(
                new RectangleF(64, 600, 896, 380),
                Color.FromArgb(0, 16, 24, 40),
                Color.FromArgb(22, 16, 24, 40),
                90f
            ))
            {
                g.FillRectangle(shade, 64, 600, 896, 380);
            }
            g.ResetClip();

            PointF center = new PointF(512, 512);
            float discRadius = 346f;

            // 圆盘柔和投影
            for (int i = 7; i >= 1; i--)
            {
                float r = discRadius + i * 4f;
                using (SolidBrush shadow = new SolidBrush(Color.FromArgb(4, 15, 23, 42)))
                {
                    g.FillEllipse(shadow, center.X - r, center.Y - r + 18f, r * 2, r * 2);
                }
            }

            using (GraphicsPath disc = new GraphicsPath())
            {
                disc.AddEllipse(center.X - discRadius, center.Y - discRadius, discRadius * 2, discRadius * 2);
                using (LinearGradientBrush discBrush = new LinearGradientBrush(
                    new RectangleF(center.X - discRadius, center.Y - discRadius, discRadius * 2, discRadius * 2),
                    Color.FromArgb(255, 9, 14, 27),
                    Color.FromArgb(255, 32, 47, 69),
                    45f
                ))
                {
                    g.FillPath(discBrush, disc);
                }

                g.SetClip(disc);

                // 右上角珊瑚色柔光
                using (GraphicsPath glowPath = new GraphicsPath())
                {
                    glowPath.AddEllipse(470, -70, 740, 740);
                    using (PathGradientBrush glow = new PathGradientBrush(glowPath))
                    {
                        glow.CenterColor = Color.FromArgb(105, 255, 95, 143);
                        glow.SurroundColors = new Color[] { Color.FromArgb(0, 255, 95, 143) };
                        g.FillPath(glow, glowPath);
                    }
                }

                // 雷达刻度环
                float[] radii = new float[] { 124f, 220f, 310f };
                int[] alphas = new int[] { 24, 38, 54 };
                for (int i = 0; i < radii.Length; i++)
                {
                    float r = radii[i];
                    using (Pen ring = new Pen(Color.FromArgb(alphas[i], 255, 255, 255), 9f))
                    {
                        g.DrawEllipse(ring, center.X - r, center.Y - r, r * 2, r * 2);
                    }
                }

                // 珊瑚色扫描扇形
                using (GraphicsPath wedge = new GraphicsPath())
                {
                    List<PointF> points = new List<PointF>();
                    points.Add(center);
                    for (float angle = -80f; angle <= -10f; angle += 1.5f)
                    {
                        double rad = angle * Math.PI / 180.0;
                        points.Add(new PointF(
                            center.X + (float)Math.Cos(rad) * 330f,
                            center.Y + (float)Math.Sin(rad) * 330f
                        ));
                    }
                    wedge.AddPolygon(points.ToArray());
                    using (LinearGradientBrush sweep = new LinearGradientBrush(
                        center,
                        new PointF(center.X + 300, center.Y - 300),
                        Color.FromArgb(118, 255, 95, 143),
                        Color.FromArgb(0, 255, 154, 90)
                    ))
                    {
                        g.FillPath(sweep, wedge);
                    }
                }

                // 白色扫描指针
                double needleAngle = -45.0 * Math.PI / 180.0;
                PointF needleTip = new PointF(
                    center.X + (float)Math.Cos(needleAngle) * 318f,
                    center.Y + (float)Math.Sin(needleAngle) * 318f
                );
                using (Pen needle = new Pen(Color.FromArgb(246, 255, 248, 243), 42f))
                {
                    needle.StartCap = LineCap.Round;
                    needle.EndCap = LineCap.Round;
                    g.DrawLine(needle, center, needleTip);
                }

                // 三个平台的信号点
                DrawPlatformBlip(g, center, 242f, -132f, Color.FromArgb(255, 251, 114, 153), 43f);
                DrawPlatformBlip(g, center, 278f, -57f, Color.FromArgb(255, 37, 244, 238), 39f);
                DrawPlatformBlip(g, center, 214f, 54f, Color.FromArgb(255, 255, 122, 26), 39f);

                // 中心目标点
                using (SolidBrush halo = new SolidBrush(Color.FromArgb(64, 255, 95, 143)))
                {
                    g.FillEllipse(halo, center.X - 88, center.Y - 88, 176, 176);
                }
                using (SolidBrush white = new SolidBrush(Color.FromArgb(255, 255, 248, 243)))
                {
                    g.FillEllipse(white, center.X - 47, center.Y - 47, 94, 94);
                }
                using (SolidBrush coral = new SolidBrush(Color.FromArgb(255, 255, 95, 143)))
                {
                    g.FillEllipse(coral, center.X - 21, center.Y - 21, 42, 42);
                }

                g.ResetClip();
                using (Pen rim = new Pen(Color.FromArgb(58, 255, 255, 255), 9f))
                {
                    g.DrawEllipse(rim, center.X - discRadius, center.Y - discRadius, discRadius * 2, discRadius * 2);
                }
            }

            using (Pen border = new Pen(Color.FromArgb(38, 15, 23, 42), 8f))
            {
                g.DrawPath(border, rounded);
            }
        }
    }

    static void DrawPlatformBlip(Graphics g, PointF c, float radius, float angleDegrees, Color color, float size)
    {
        double rad = angleDegrees * Math.PI / 180.0;
        float x = c.X + (float)Math.Cos(rad) * radius;
        float y = c.Y + (float)Math.Sin(rad) * radius;
        using (SolidBrush white = new SolidBrush(Color.FromArgb(255, 255, 255, 255)))
        {
            g.FillEllipse(white, x - size, y - size, size * 2, size * 2);
        }
        using (SolidBrush dot = new SolidBrush(color))
        {
            float inner = size * 0.68f;
            g.FillEllipse(dot, x - inner, y - inner, inner * 2, inner * 2);
        }
    }

    static GraphicsPath Rounded(RectangleF r, float radius)
    {
        GraphicsPath path = new GraphicsPath();
        float d = radius * 2f;
        path.AddArc(r.X, r.Y, d, d, 180f, 90f);
        path.AddArc(r.Right - d, r.Y, d, d, 270f, 90f);
        path.AddArc(r.Right - d, r.Bottom - d, d, d, 0f, 90f);
        path.AddArc(r.X, r.Bottom - d, d, d, 90f, 90f);
        path.CloseFigure();
        return path;
    }
}
