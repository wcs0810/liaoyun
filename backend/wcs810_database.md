<!-- 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash -->

# 数据库建表与测试数据记录（按执行顺序追加）

```sql
-- 辽韵 · 辽宁文化互动体验应用 数据库重建脚本（MySQL）
-- 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
-- 说明：按执行顺序排列，仅凭本文件即可在新机器上完整重建数据库。

-- ========== 1. 创建数据库 ==========
CREATE DATABASE IF NOT EXISTS wcs_liao_810 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wcs_liao_810;

-- ========== 2. 分类表 wcs_category ==========
DROP TABLE IF EXISTS wcs_content;
DROP TABLE IF EXISTS wcs_user;
DROP TABLE IF EXISTS wcs_category;
CREATE TABLE wcs_category (
  wcs_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  wcs_name VARCHAR(32) NOT NULL COMMENT '分类名称',
  wcs_code VARCHAR(32) NOT NULL COMMENT '英文标识',
  wcs_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  PRIMARY KEY (wcs_id),
  UNIQUE KEY wcs_uk_code (wcs_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文化分类表';

INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (1, '辽景', 'jing', 1);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (2, '辽味', 'wei', 2);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (3, '辽风', 'feng', 3);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (4, '辽韵', 'yun', 4);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (5, '辽史', 'shi', 5);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (6, '辽艺', 'yi', 6);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (7, '辽匠', 'jiang', 7);
INSERT INTO wcs_category (wcs_id, wcs_name, wcs_code, wcs_sort) VALUES (8, '辽城', 'cheng', 8);

-- ========== 3. 内容表 wcs_content ==========
CREATE TABLE wcs_content (
  wcs_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '内容主键',
  wcs_title VARCHAR(120) NOT NULL COMMENT '标题',
  wcs_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  wcs_intro VARCHAR(255) NOT NULL DEFAULT '' COMMENT '简介',
  wcs_detail TEXT COMMENT '正文',
  wcs_image VARCHAR(255) NOT NULL DEFAULT '' COMMENT '配图路径',
  wcs_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  wcs_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (wcs_id),
  KEY wcs_idx_cat (wcs_category_id),
  CONSTRAINT wcs_fk_cat FOREIGN KEY (wcs_category_id) REFERENCES wcs_category (wcs_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文化内容表';

INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('鸭绿江断桥', 1, '见证历史的钢铁之桥', '鸭绿江断桥位于丹东，是鸭绿江上第一座大桥，1909年由日本修建。抗美援朝战争期间，美军飞机多次轰炸，朝方一侧桥梁被炸毁，仅存中方半截桥体，因此得名"断桥"。如今断桥已成为爱国主义教育基地，桥身上弹痕累累，铭刻着那段战火纷飞的岁月。', 'images/img_017.jpg', 1, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('千山风景区', 1, '东北第一名山，千山万壑', '千山位于鞍山市东南，因有近千座形似莲花的奇峰而得名，素有"东北明珠""东北第一名山"之誉。景区内峰峦叠嶂、古刹林立，龙泉寺、大安寺等道教与佛教建筑依山而建，四季景色各异，是辽南地区最具代表性的山岳型风景区。', 'images/img_018.jpg', 2, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('凤凰山', 1, '辽东第一名山', '凤凰山位于丹东凤城，以雄、险、幽、奇、秀闻名，主峰攒云峰海拔 836.4 米。山间古迹众多，老牛背、百步紧等险峰栈道步步惊心，秋季红叶漫山，冬季雾凇晶莹，是辽东地区著名的风景名胜区与道教文化名山。', 'images/img_019.jpg', 3, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('金石滩', 1, '海上石林，地质奇观', '金石滩位于大连市金州区，是国家地质公园，以独特的海蚀地貌著称。数亿年的海水侵蚀造就了形态各异的岩石景观，龟裂石、金石园等景点令人叹为观止。这里也是大连滨海度假胜地，蓝天碧海与金色沙滩交相辉映。', 'images/img_020.jpg', 4, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('冰峪沟', 1, '北方小桂林', '冰峪沟位于大连庄河，因冰川地貌与喀斯特地貌交汇而闻名，被誉为"北方小桂林"。沟内溪水清澈、峰峦倒映，英纳河蜿蜒其间，两岸林木葱郁，夏季清凉避暑，冬季冰瀑悬挂，是辽东半岛难得一见的山水画廊。', 'images/img_021.jpg', 5, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('本溪水洞', 1, '世界最长地下暗河', '本溪水洞位于本溪市，是数百万年形成的特大型充水溶洞，全长约 5800 米，可乘船游览部分约 2800 米，有"世界第一长地下充水溶洞"之称。洞内钟乳石、石笋、石柱千姿百态，在五彩灯光映照下如梦似幻，乘船穿行其间仿佛置身地下仙境。', 'images/img_022.jpg', 6, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('红海滩', 1, '世界最大芦苇湿地', '红海滩位于盘锦市，是一片由碱蓬草构成的红色海岸。每年夏秋季节，碱蓬草由绿转红，绵延数百公里，形成"世界红色海岸线"的壮丽景观。这里是丹顶鹤等珍稀鸟类的栖息地，苇海湿地、稻田风光与石油工业井架交织成一幅独特的生态画卷。', 'images/img_023.jpg', 7, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沈阳棋盘山', 1, '都市休闲胜地', '棋盘山位于沈阳市东北部，因山形似棋盘而得名，是沈阳市民休闲度假的后花园。景区内森林茂密、湖泊环绕，秀湖碧波荡漾，是夏季避暑、秋季赏红叶、冬季滑雪的理想去处，也是沈阳世博园的所在地。', 'images/img_024.jpg', 8, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沈阳故宫', 1, '清代初期皇宫，世界遗产', '沈阳故宫，又称盛京皇宫，始建于 1625 年，是清王朝入关前的皇宫，中国现存两大完整的皇家宫殿建筑群之一。它融合了满、汉、蒙古、藏等多民族建筑风格，东路大政殿、十王亭等建筑别具一格，1961 年列为全国重点文物保护单位，2004 年作为明清故宫扩展项目列入世界文化遗产。', 'images/img_025.jpg', 9, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('老铁山', 1, '黄渤海分界线，候鸟天堂', '老铁山位于大连旅顺，是辽东半岛的最南端，黄海与渤海在此交汇，形成一道清晰的分界线，晴天时肉眼可见两海颜色分明。这里也是东北亚候鸟迁徙的重要通道，每年春秋有数百万只候鸟经此迁徙，被誉为"鸟的驿站"。', 'images/img_026.jpg', 10, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('兴城古城', 1, '明代古城，宁远大捷之地', '兴城古城位于葫芦岛兴城市，始建于明宣德三年（1428 年），是我国保存最完整的四座明代古城之一。明末名将袁崇焕曾在此取得"宁远大捷"，重创后金军。古城城墙、钟鼓楼、文庙等建筑保存完好，漫步其间，古韵悠然。', 'images/img_027.jpg', 11, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('青山沟', 1, '神仙居住的地方', '青山沟位于丹东宽甸满族自治县，森林覆盖率高达 80% 以上，是联合国教科文组织认定的"世界六大无污染区"之一。景区内飞瀑流泉、碧潭清溪、云海日出相映成趣，被誉为"神仙居住的地方"，是远离喧嚣、亲近自然的世外桃源。', 'images/img_028.jpg', 12, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('锅包肉', 2, '外酥里嫩，酸甜可口', '锅包肉是东北最具代表性的名菜，选用新鲜猪里脊肉切片，裹淀粉油炸至金黄酥脆，再浇上糖醋调制的酸甜酱汁。成品色泽金黄、外酥里嫩、酸甜适口，是辽菜馆子的看家功夫菜，也是沈阳人宴客待友的经典。', 'images/img_029.jpg', 13, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('东北大拉皮', 2, '爽滑Q弹，酱香浓郁', '东北大拉皮以马铃薯淀粉为原料制成晶莹剔透的宽粉皮，口感爽滑筋道。搭配黄瓜丝、胡萝卜丝、香菜等蔬菜，淋上芝麻酱、蒜末、醋调制的秘制酱汁，清凉开胃，是东北餐桌上一道家喻户晓的凉菜。', 'images/img_030.jpg', 14, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('老边饺子', 2, '老边饺子，百年传承', '老边饺子始创于 1829 年，由边福在沈阳创立，以皮薄馅大、鲜香味美著称，是沈阳最负盛名的老字号美食。其馅料经煸炒后拌制，口味独特，蒸、煮、煎样样皆宜，被誉为"天下第一饺"。', 'images/img_031.jpg', 15, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族萨其马', 2, '宫廷点心，酥香甜蜜', '萨其马是满族传统糕点，以鸡蛋、面粉和面，切成细条油炸后拌入糖浆，压制成块。口感酥松绵软、香甜不腻，曾是清代宫廷御用点心，后来流传民间，成为全国闻名的传统甜点。', 'images/img_032.jpg', 16, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('锦州烧烤', 2, '闻名全国的烧烤之都', '锦州烧烤以其选料考究、腌制独特、烤工精湛而闻名全国。烤羊肉串、烤鸡翅、烤生蚝等品类丰富，炭火之上滋滋作响、香气四溢，配上一杯冰镇啤酒，是锦州夜市最具烟火气的美食名片。', 'images/img_033.jpg', 17, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('大连焖子', 2, '海的味道，城市记忆', '大连焖子以红薯淀粉熬制而成，冷却后切成方块，煎至两面金黄焦脆，淋上芝麻酱、酱油、蒜汁与辣椒油。入口外焦里嫩、酱香浓郁，是大连人从小吃到大的街头小吃，承载着一座城市的海味记忆。', 'images/img_034.jpg', 18, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('老雪花啤酒', 2, '辽沈大地的液体面包', '雪花啤酒诞生于 1993 年，是中国第一个全国性啤酒品牌，老雪花以其醇厚浓郁的口感深受辽沈人民喜爱，被亲切地称为"液体面包"。夏夜街边，一把烤串、一瓶老雪，是东北人最熟悉的消夏方式。', 'images/img_035.jpg', 19, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沟帮子熏鸡', 2, '百年老字号，香飘百里', '沟帮子熏鸡始创于 1889 年，是辽宁北镇沟帮子镇的传统名产。选用优质土鸡，经老汤卤制后用十几种香料熏烤而成，色泽金黄、熏香浓郁、肉质紧实，冷吃热食皆宜，是东北熏酱美食的代表。', 'images/img_036.jpg', 20, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('小鸡炖蘑菇', 2, '东北名菜，鲜香浓郁', '小鸡炖蘑菇是东北传统炖菜的代表，选用散养小鸡与东北特产榛蘑同炖，汤汁浓郁、鸡肉鲜嫩、蘑菇滑润，鲜香扑鼻。榛蘑特有的山野香气融入鸡汤，再配以粉条吸汁，是东北人冬日餐桌上的暖心硬菜。', 'images/img_037.jpg', 21, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('猪肉炖粉条', 2, '家常经典，软糯入味', '猪肉炖粉条被称为"东北四大炖"之首，选用五花肉与宽粉条同炖，粉条充分吸收肉汁，软糯弹滑，五花肉肥而不腻、入口即化。这道菜质朴醇厚，是东北家庭冬日里最温暖的家常味道。', 'images/img_038.jpg', 22, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('丹东黄蚬子', 2, '鲜美多汁，海味之首', '丹东黄蚬子是丹东特产海鲜，因产地水质优良而肉质鲜嫩、肥美多汁。可清蒸、爆炒、碳烤，尤以碳烤黄蚬子最为经典，烤至壳开汁溢，蘸上蒜蓉酱，是丹东海鲜的金字招牌。', 'images/img_039.jpg', 23, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沈阳回头', 2, '清真名吃，外酥里嫩', '沈阳回头是沈阳回民的传统清真小吃，形似长方形的饺子，两端弯折如"回头"之势。以牛羊肉为馅，煎至金黄酥脆，皮薄馅足、鲜香多汁，是沈阳人早餐与夜市的经典美味。', 'images/img_040.jpg', 24, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族颁金节', 3, '满族族庆之日，纪念满族命名的节日', '颁金节是满族的族庆之日，纪念 1635 年皇太极正式定族名为"满洲"。"颁金"为满语"诞生、创造"之意。每逢农历十月十三，满族同胞身着传统服饰，举行祭祀、歌舞、传统体育竞技等活动，共庆民族节日。', 'images/img_041.jpg', 25, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('朝鲜族端午', 3, '流龙舟、荡秋千、踏草', '辽宁丹东的朝鲜族同胞过端午节，保留着荡秋千、跳板、摔跤、踏草等传统习俗。妇女们身着鲜艳的朝鲜族服饰，在秋千上高高荡起，欢歌笑语，展现了朝鲜族能歌善舞、乐观向上的民族性格。', 'images/img_042.jpg', 26, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族婚俗', 3, '跨火盆、拜天地、坐帐', '满族传统婚俗程序繁复、礼数讲究，包含跨火盆、抱宝瓶、拜天地、坐帐、合卺等环节。新娘身着红衣、头戴凤冠，新郎披红挂彩，在唢呐与鞭炮声中完成仪式，处处体现着满族人民对婚姻的重视与祝福。', 'images/img_043.jpg', 27, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('海城高跷', 3, '国家级非物质文化遗产', '海城高跷是流行于辽宁海城一带的民间舞蹈，表演者脚踩高跷，身着彩衣，做出扭、翻、跳等高难度动作，诙谐风趣。2006 年被列入国家级非物质文化遗产名录，是东北民间社火的重要代表。', 'images/img_044.jpg', 28, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('本溪评书', 3, '北方评书重要流派', '本溪评书是北方评书的重要流派，以田连元为代表，讲究"说、学、逗、唱"，语言生动、节奏明快。表演者手持折扇，在茶楼书场讲述历史演义与英雄故事，是东北曲艺文化的重要组成部分。', 'images/img_045.jpg', 29, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('东北大秧歌', 3, '热烈欢快的民俗舞蹈', '东北大秧歌是流传于东北三省的传统民间舞蹈，表演者手持彩扇、红绸，随着锣鼓与唢呐的节奏扭动起舞，动作夸张热烈、欢快奔放。每逢节庆庙会，男女老少齐上阵，是最具感染力的关东民俗盛景。', 'images/img_046.jpg', 30, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('蒙古族那达慕', 3, '摔跤、赛马、射箭的传统盛会', '那达慕是蒙古族的传统盛会，意为"娱乐、游戏"。辽宁阜新的蒙古族同胞在农历七八月间举行那达慕大会，进行摔跤、赛马、射箭"男儿三艺"比赛，辅以歌舞表演与物资交流，尽显草原民族的豪迈。', 'images/img_047.jpg', 31, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族祭祖', 3, '缅怀祖先，传承家族文化', '满族祭祖是满族家庭的重要传统，于春秋大祭时举行。族人齐聚祠堂，供奉祭品、焚香叩拜，追思祖先、祈求庇佑。仪式庄重肃穆，是满族传承家族文化、凝聚宗族情感的重要纽带。', 'images/img_048.jpg', 32, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('辽南皮影', 3, '辽南地区独特的皮影艺术', '辽南皮影流传于大连瓦房店、庄河等地，皮影造型古朴、刀工细腻，唱腔融合东北大鼓与地方戏曲元素。艺人在幕布后操纵影人，借灯影演绎历史故事与民间传说，是辽南地区独具特色的民间艺术。', 'images/img_049.jpg', 33, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族冰嬉', 3, '清代宫廷冰上体育活动', '满族冰嬉源自女真人的冰雪渔猎传统，清代被列为宫廷体育，乾隆年间更定为"国俗"。冰嬉内容丰富，包括冰上蹴鞠、冰床、冰上抢球等项目，是北方冬季最具特色的传统体育活动。', 'images/img_050.jpg', 34, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族剪纸', 4, '指尖上的千年艺术', '满族剪纸流传于辽宁岫岩、新宾等地，以其粗犷豪放、风格独特著称。题材多以满族神话、萨满崇拜、花鸟鱼虫为主，采用阴阳镂刻、折剪等技法，将传说与吉祥图案化作朱红纸上的镂空艺术。2008 年被列入国家级非物质文化遗产名录。', 'images/img_009.jpg', 35, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('辽西皮影', 4, '灯光下的古老传说', '辽西皮影以凌源、喀左等地为代表，皮影造型夸张、线条流畅，唱腔高亢激昂，融合了东北大鼓、二人转等多种地方戏曲元素。艺人在白色幕布后操纵影人，借灯光投射演绎千古故事，形成独具一格的民间戏剧艺术。', 'images/img_010.jpg', 36, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('二人转', 4, '东北大地上的说唱艺术', '二人转是流行于东北三省的民间说唱艺术，俗称"小秧歌""双玩艺"。由一男一女载歌载舞，集唱、说、扮、舞、绝于一体，幽默风趣、热闹喜庆。2006 年被列入国家级非物质文化遗产名录，是东北最具代表性的民间艺术。', 'images/img_011.jpg', 37, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('岫岩玉雕', 4, '玉润匠心，传承千年', '岫岩玉雕以辽宁岫岩盛产的岫岩玉为原料，是中国玉雕的重要流派。岫岩玉质地温润、色泽丰富，艺人以"巧色"工艺著称，利用玉料天然色泽雕琢出人物、花鸟、器皿等栩栩如生的作品。2006 年列入第一批国家级非物质文化遗产名录。', 'images/img_012.jpg', 38, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('满族刺绣', 4, '针线之间的民族记忆', '满族刺绣以盘金绣、补绣等技法见长，图案多取材于花鸟、龙凤、祥云等吉祥纹样。绣品针法细腻、色彩浓烈，广泛用于衣饰、荷包、枕顶等生活用品，是满族妇女指尖上代代相传的民族记忆。', 'images/img_013.jpg', 39, '2026-11-30 13:50:45');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('萨满舞', 4, '神秘的古老祭祀', '萨满舞源于满族及北方民族的萨满教祭祀活动，舞者身着神衣、头戴神帽、手持神鼓，在火光与鼓点中起舞，模拟神灵附体，具有浓厚的神秘色彩。它是北方民族原始信仰与舞蹈艺术的结合，是研究民族文化的活化石。', 'images/img_014.jpg', 40, '2026-11-30 13:50:46');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('辽东鼓乐', 4, '东北民间的鼓乐之声', '辽东鼓乐是流传于辽宁南部地区的民间器乐合奏，以唢呐、笙、鼓、锣等乐器为主，曲调热烈奔放。常用于婚丧嫁娶、节庆庙会等场合，是东北民间礼俗中不可或缺的声音记忆。', 'images/img_015.jpg', 41, '2026-11-30 13:50:46');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('抚顺煤精雕刻', 4, '黑金之上的艺术之花', '抚顺煤精雕刻以当地特产煤精石为原料，质地细腻黝黑、温润如玉，宜于雕刻。作品题材有人物、动物、山水等，是抚顺独有的民间工艺，2008 年被列入国家级非物质文化遗产名录。', 'images/img_016.jpg', 42, '2026-11-30 13:50:46');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('牛河梁红山文化遗址', 5, '中华文明曙光，女神庙与积石冢', '牛河梁遗址位于朝阳市建平县与凌源市交界处，距今约 5500 年，属红山文化晚期。遗址群由女神庙、祭坛和积石冢构成，出土泥塑女神头像、玉猪龙等重器，被学界视为中华文明起源的重要实证，将中华文明史向前推进约一千年。', 'images/img_067.jpg', 1, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沈阳新乐遗址', 5, '七千年前的新石器聚落', '新乐遗址位于沈阳市皇姑区，距今约 7200 年，是一处新石器时代母系氏族聚落遗址。遗址出土大量压印纹陶器、细石器与碳化黍粒，其中木雕鸟形权杖被誉为"中国最早的木雕艺术品"，为研究辽河流域早期农业与聚落形态提供了珍贵实物。', 'images/img_068.jpg', 2, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('海城喇叭戏', 6, '辽南地方戏曲的活化石', '海城喇叭戏发源于鞍山海城，因以唢呐（当地称"喇叭"）为主要伴奏乐器而得名，是辽宁独有的地方戏曲剧种。唱腔吸收了民歌、秧歌与皮影的曲调，剧目多为生活小戏，语言诙谐生动，2008 年被列入国家级非物质文化遗产名录。', 'images/img_044.jpg', 1, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('东北大鼓', 6, '说唱结合的关东曲艺', '东北大鼓是流行于辽宁、吉林、黑龙江的说唱艺术，以三弦伴奏、击鼓说唱为特色。唱腔分"奉调""东城调""西城调"等流派，曲目多取材于历史演义与民间故事，2006 年被列入国家级非物质文化遗产名录，是东北曲艺的重要代表。', 'images/img_045.jpg', 2, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('岫岩玉雕', 7, '中国四大名玉之乡的匠心', '岫岩满族自治县是中国四大名玉之一岫玉的主产地，玉雕技艺历史悠久。匠人依玉料的天然色泽与纹理因材施艺，素活、人物、花鸟、山水各具风格，作品曾作为国礼赠送外宾，2006 年被列入国家级非物质文化遗产名录。', 'images/img_012.jpg', 1, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('抚顺煤精雕刻', 7, '黑金之上的艺术之花', '抚顺煤精雕刻以当地特产煤精石为原料，质地细腻黝黑、易于雕琢。匠人以人物、动物、山水、文具为题材，讲究刀法圆润、造型传神，是抚顺独有的传统工艺，2008 年被列入国家级非物质文化遗产名录。', 'images/img_016.jpg', 2, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('大连中山广场建筑群', 8, '近代城市风貌的露天博物馆', '大连中山广场始建于 1899 年，直径约 213 米，广场四周环绕着十余栋近代欧式建筑，涵盖哥特式、文艺复兴式、折衷主义等多种风格，多建于 20 世纪初。这些建筑保存完好并仍在使用，被誉为"露天的近代建筑博物馆"，是大连城市记忆的核心。', 'images/img_020.jpg', 1, '2026-12-05 09:30:00');
INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort, wcs_create_time) VALUES ('沈阳中街', 8, '四百年商业老街', '沈阳中街始建于 1625 年，因位于沈阳古城十字街之中部而得名，是中国最早的商业步行街之一。四百年来商肆云集、老字号林立，吉顺丝房、萃华金店等历史建筑留存至今，传统商铺与现代商业在此交汇，见证着盛京古城的市井繁华。', 'images/img_025.jpg', 2, '2026-12-05 09:30:00');

-- ========== 4. 用户表 wcs_user ==========
CREATE TABLE wcs_user (
  wcs_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  wcs_username VARCHAR(32) NOT NULL COMMENT '登录名',
  wcs_password VARCHAR(255) NOT NULL COMMENT '密码（scrypt 加盐哈希）',
  wcs_nickname VARCHAR(32) NOT NULL DEFAULT '' COMMENT '昵称',
  wcs_role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色：user=普通用户 admin=管理员',
  wcs_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (wcs_id),
  UNIQUE KEY wcs_uk_username (wcs_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('admin', '832623b0f139d4e2fd8d0e79d863dc76:75db49da9d82e4e6b6725509bea6138f2693099544d22359eeb61dc15b38b01f59311273f36edc43a5e289066131e2e0096cfa91bef9fa47cd184903340624c4', '管理员', 'admin');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('wcs810', '20245ee10e94a30ff4b7293380736ec5:1764e036c8b3b66c6bab8875592f375aa0baf0d4aeb1db40278fcd6ffc23615e11c202abd238bb2aab5428992aa346ac3f04c422dd926424816bc2bc771813d0', '王传淞', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('zhangsan', 'e7f6c579a2899ed4b327113386afe40f:0fd416315d66b3697d85a400dcab83f934ba6a3a431599f8e8b711e2f4e2bf17aaed9816651a1247057686e414ccf5c98faa3e5d70187ebbacdcbd54e70e4ffa', '张三', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('lisi', '8f332604411d6560bba8d13574cfb49b:6b3e2b17cd39d848d67cd4cf61237a6d416c12071e0edfbc0e98064e3d90db1c0d553699844121b527d18b88cbc2cb3c05fc51b87d379a6f7d173902780abfa5', '李四', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('wangwu', '91dcd220b7fa9a32f9cbd32d8ac4de66:640f0dd6a66033d726e0b55d80fca43ab1b1932e4beb50dd5f3d40cfde15c7bb7586a2e05f16ab69826899564b4b281857906498cd98dea329e651e3161a3565', '王五', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('zhaoliu', 'aaf5e084e48902a9dc09cf05a931133f:ba1fe2a13a2a76f4540ecdfed50d108aece901d524aff7114cfe3bc4f980d291614a47e0a97fa602c18f3b9104c2f552eef54bab2fe57a0f674dbf83dd98db02', '赵六', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('sunqi', '4b26cf3882c149ab42570d6f7036d404:f34a8ee54e98371aad39f76da0b993f40d6518d559a00698defde554adf7665acd28eaffefc51a68bd16d82e477d6b911c5524d47ef87f970b2eeef5230015f3', '孙七', 'user');
INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES ('zhouba', '91ef4a38e32bac161922cda11f99d748:6ad9827e2abbb6032f57a9b7d3d79fd8c4335cc427dc9495ff26868884656f69724625fab34de66fd537766309e031dca883ae4474bf649c055bf67cccda3587', '周八', 'user');

-- 测试数据说明：8 条分类、50 条内容、8 个用户（admin/admin123 为管理员，wcs810/810810 为普通演示账号）。
```
